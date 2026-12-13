import { Startup } from '../models/Startup.js';
import { Contact } from '../models/Contact.js';
import { Bookmark } from '../models/Bookmark.js';
import { OutreachDraft } from '../models/OutreachDraft.js';
import { DiscoveryRun } from '../models/DiscoveryRun.js';

export const analyticsService = {
  async getOverview(userId) {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [
      totalStartups,
      newThisWeek,
      enrichedStartups,
      partialStartups,
      careersPagesCount,
      startupsWithPublicContact,
      savedCompaniesCount,
      outreachDraftsCount,
      industryAgg,
      countryAgg,
      techAgg,
      outreachPurposeAgg,
      weeklyDiscoveredAgg,
      recentRuns,
      recentStartups,
    ] = await Promise.all([
      Startup.countDocuments(),
      Startup.countDocuments({ discoveredAt: { $gte: sevenDaysAgo } }),
      Startup.countDocuments({ enrichmentStatus: 'Enriched' }),
      Startup.countDocuments({ enrichmentStatus: 'Partial' }),
      Startup.countDocuments({ careersUrl: { $ne: null } }),
      Contact.distinct('startup', { type: { $in: ['email', 'contact_page'] } }),
      Bookmark.countDocuments({ user: userId }),
      OutreachDraft.countDocuments({ user: userId }),
      Startup.aggregate([
        { $group: { _id: '$industry', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Startup.aggregate([
        { $group: { _id: '$country', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      Startup.aggregate([
        { $unwind: '$technologies' },
        { $group: { _id: '$technologies', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      OutreachDraft.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$purpose', drafts: { $sum: 1 } } },
      ]),
      Startup.aggregate([
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$discoveredAt' },
            },
            discovered: { $sum: 1 },
            enriched: {
              $sum: { $cond: [{ $eq: ['$enrichmentStatus', 'Enriched'] }, 1, 0] },
            },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 14 },
      ]),
      DiscoveryRun.find().sort({ startedAt: -1 }).limit(5).lean(),
      Startup.find().sort({ discoveredAt: -1 }).limit(3).lean(),
    ]);

    const denom = totalStartups || 1;
    const publicContactCount = startupsWithPublicContact.length;

    return {
      kpis: {
        totalStartups,
        newThisWeek,
        enrichedStartups,
        careersPagesCount,
        availablePublicContacts: publicContactCount,
        savedCompaniesCount,
        outreachDraftsCount,
      },
      rates: {
        enrichmentRate: totalStartups ? Math.round((enrichedStartups / denom) * 100) : 0,
        partialRate: totalStartups ? Math.round((partialStartups / denom) * 100) : 0,
        contactRate: totalStartups ? Math.round((publicContactCount / denom) * 100) : 0,
        careersRate: totalStartups ? Math.round((careersPagesCount / denom) * 100) : 0,
      },
      industryDistribution: industryAgg.map((row) => ({
        name: row._id || 'Unspecified',
        count: row.count,
      })),
      countryDistribution: countryAgg.map((row) => ({
        name: row._id || 'Unspecified',
        count: row.count,
      })),
      technologyDistribution: techAgg.map((row) => ({
        name: row._id,
        count: row.count,
      })),
      outreachStats: outreachPurposeAgg.map((row) => ({
        purpose: row._id,
        drafts: row.drafts,
      })),
      discoveryActivity: weeklyDiscoveredAgg.map((row) => ({
        week: row._id,
        discovered: row.discovered,
        enriched: row.enriched,
      })),
      recentRuns,
      recentStartups,
    };
  },
};
