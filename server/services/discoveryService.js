import { Startup } from '../models/Startup.js';
import { DiscoveryRun } from '../models/DiscoveryRun.js';
import { tavilyService } from './tavilyService.js';
import { enrichmentService } from './enrichmentService.js';
import { ApiError } from '../utils/apiHelpers.js';

let activeDiscoveryLock = false;

export function createDiscoveryService({
  searchProvider = tavilyService,
  enrichProvider = enrichmentService,
} = {}) {
  return {
    isDiscoveryRunning() {
      return activeDiscoveryLock;
    },

    async runDiscovery({
      userId = null,
      triggerType = 'manual',
      filters = {},
      enrichDiscovered = true,
    } = {}) {
      if (activeDiscoveryLock) {
        throw new ApiError(409, 'A discovery run is already in progress. Please wait for it to complete.');
      }

      activeDiscoveryLock = true;

      const run = await DiscoveryRun.create({
        user: userId,
        triggerType,
        filters: {
          query: filters.query || '',
          industry: filters.industry || 'All',
          country: filters.country || 'All',
          technologies: filters.technologies || [],
        },
        status: 'running',
        startedAt: new Date(),
      });

      const runErrors = [];
      const addedStartups = [];
      let startupsFound = 0;
      let startupsSkipped = 0;

      try {
        const searchResult = await searchProvider.searchStartups(filters);
        run.searchQueries = searchResult.queries || [];

        if (Array.isArray(searchResult.errors) && searchResult.errors.length > 0) {
          runErrors.push(...searchResult.errors);
        }

        const candidates = Array.isArray(searchResult.candidates) ? searchResult.candidates : [];
        startupsFound = candidates.length;

        const candidateDomains = candidates.map((c) => c.normalizedDomain).filter(Boolean);
        const existingDocs = await Startup.find({
          normalizedDomain: { $in: candidateDomains },
        })
          .select('normalizedDomain')
          .lean();
        const existingSet = new Set(existingDocs.map((d) => d.normalizedDomain));

        for (const candidate of candidates) {
          if (!candidate.normalizedDomain || existingSet.has(candidate.normalizedDomain)) {
            startupsSkipped += 1;
            continue;
          }

          try {
            const created = await Startup.create({
              ...candidate,
              discoveredAt: new Date(),
            });
            existingSet.add(created.normalizedDomain);
            addedStartups.push(created);
          } catch (saveErr) {
            if (saveErr?.code === 11000) {
              startupsSkipped += 1;
            } else {
              runErrors.push({
                stage: 'save',
                target: candidate.normalizedDomain,
                message: saveErr.message,
              });
            }
          }
        }

        if (enrichDiscovered && addedStartups.length > 0) {
          for (const startupDoc of addedStartups) {
            try {
              const enrichResult = await enrichProvider.enrichStartup(startupDoc._id);
              if (enrichResult?.error) {
                runErrors.push({
                  stage: 'enrichment',
                  target: startupDoc.normalizedDomain,
                  message: enrichResult.error,
                });
              }
            } catch (enrichErr) {
              runErrors.push({
                stage: 'enrichment',
                target: startupDoc.normalizedDomain,
                message: enrichErr.message,
              });
            }
          }
        }

        const refreshedAdded = addedStartups.length
          ? await Startup.find({ _id: { $in: addedStartups.map((s) => s._id) } }).lean()
          : [];

        run.startupsFound = startupsFound;
        run.startupsAdded = addedStartups.length;
        run.startupsSkipped = startupsSkipped;
        run.errors = runErrors;
        run.completedAt = new Date();
        run.status =
          runErrors.length > 0 && addedStartups.length === 0 && startupsFound === 0
            ? 'failed'
            : runErrors.length > 0
            ? 'partial'
            : 'completed';

        await run.save();

        return {
          run: run.toObject(),
          startups: refreshedAdded,
        };
      } catch (err) {
        run.status = 'failed';
        run.completedAt = new Date();
        run.errors = [
          ...runErrors,
          {
            stage: 'pipeline',
            target: 'discovery',
            message: err.message || 'Discovery pipeline failed.',
          },
        ];
        await run.save();
        throw err;
      } finally {
        activeDiscoveryLock = false;
      }
    },

    async listRuns({ page = 1, limit = 15 } = {}) {
      const skip = (page - 1) * limit;
      const [items, total] = await Promise.all([
        DiscoveryRun.find().sort({ startedAt: -1 }).skip(skip).limit(limit).lean(),
        DiscoveryRun.countDocuments(),
      ]);

      return {
        items,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / limit)),
        },
      };
    },

    async getRunById(id) {
      const run = await DiscoveryRun.findById(id).lean();
      if (!run) {
        throw new ApiError(404, 'Discovery run not found.');
      }
      return run;
    },
  };
}

export const discoveryService = createDiscoveryService();
