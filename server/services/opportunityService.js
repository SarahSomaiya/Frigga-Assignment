import { Opportunity } from '../models/Opportunity.js';
import { ApiError } from '../utils/apiHelpers.js';

const ROLE_CATEGORY_MAP = [
  { pattern: /generative\s*ai|llm/i, category: 'Generative AI Engineer' },
  { pattern: /research\s*intern|intern/i, category: 'Research Intern' },
  { pattern: /data\s*engineer/i, category: 'Data Engineer' },
  { pattern: /ml\s*engineer|machine\s*learning/i, category: 'ML Engineer' },
  { pattern: /software\s*(developer|engineer)|full[- ]?stack|backend|frontend/i, category: 'Software Developer' },
  { pattern: /ai\s*engineer|applied\s*ai/i, category: 'AI Engineer' },
];

function inferRoleCategory(title = '') {
  for (const entry of ROLE_CATEGORY_MAP) {
    if (entry.pattern.test(title)) return entry.category;
  }
  return 'AI Engineer';
}

export const opportunityService = {
  async listOpportunities({
    search = '',
    roleCategory = 'All',
    verificationStatus = 'All',
    startupId = '',
    page = 1,
    limit = 20,
  } = {}) {
    const query = {};
    if (roleCategory && roleCategory !== 'All') {
      query.roleCategory = roleCategory;
    }
    if (verificationStatus && verificationStatus !== 'All') {
      query.verificationStatus = verificationStatus;
    }
    if (startupId) {
      query.startup = startupId;
    }
    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [
        { title: regex },
        { description: regex },
        { location: regex },
        { roleCategory: regex },
      ];
    }

    const skip = (page - 1) * limit;
    const [items, total, statusAgg] = await Promise.all([
      Opportunity.find(query)
        .populate('startup', 'name normalizedDomain website industry location careersUrl')
        .sort({ discoveredAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Opportunity.countDocuments(query),
      Opportunity.aggregate([
        { $group: { _id: '$verificationStatus', count: { $sum: 1 } } },
      ]),
    ]);

    const breakdown = {
      verified: 0,
      careers: 0,
      unconfirmed: 0,
    };
    for (const row of statusAgg) {
      if (row._id === 'Verified Job Listing') breakdown.verified = row.count;
      else if (row._id === 'Careers Page') breakdown.careers = row.count;
      else if (row._id === 'Unconfirmed Signal') breakdown.unconfirmed = row.count;
    }

    return {
      items,
      breakdown,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  },

  async getOpportunityById(id) {
    const opportunity = await Opportunity.findById(id)
      .populate('startup', 'name normalizedDomain website industry location careersUrl')
      .lean();
    if (!opportunity) {
      throw new ApiError(404, 'Opportunity not found.');
    }
    return opportunity;
  },

  /**
   * Persist opportunity signals conservatively without inventing job postings.
   * Only creates "Verified Job Listing" when extracted listings contain an explicit role title and application URL.
   */
  async syncFromEnrichment({ startup, careersUrl = null, jobListings = [], hiringSignalText = '' }) {
    const createdOrUpdated = [];

    if (Array.isArray(jobListings) && jobListings.length > 0) {
      for (const job of jobListings) {
        if (!job?.title?.trim() || !job?.applicationUrl?.trim()) continue;
        const doc = await Opportunity.findOneAndUpdate(
          {
            startup: startup._id,
            title: job.title.trim(),
            sourceUrl: job.sourceUrl || careersUrl || startup.website,
          },
          {
            $set: {
              roleCategory: inferRoleCategory(job.title),
              description: job.description || '',
              location: job.location || startup.location || 'Unspecified',
              employmentType: job.employmentType || 'Full-time',
              applicationUrl: job.applicationUrl.trim(),
              verificationStatus: 'Verified Job Listing',
              stack: startup.technologies || [],
              discoveredAt: new Date(),
            },
          },
          { upsert: true, new: true }
        );
        createdOrUpdated.push(doc);
      }
    }

    if (createdOrUpdated.length === 0 && careersUrl) {
      const doc = await Opportunity.findOneAndUpdate(
        {
          startup: startup._id,
          title: `${startup.name} — Careers Portal`,
          sourceUrl: careersUrl,
        },
        {
          $set: {
            roleCategory: 'AI Engineer',
            description:
              'Official careers page discovered on company website. Individual role postings were not parsed automatically.',
            location: startup.location || 'Unspecified',
            employmentType: 'See Portal',
            applicationUrl: careersUrl,
            verificationStatus: 'Careers Page',
            stack: startup.technologies || [],
            discoveredAt: new Date(),
          },
        },
        { upsert: true, new: true }
      );
      createdOrUpdated.push(doc);
    } else if (createdOrUpdated.length === 0 && hiringSignalText) {
      const doc = await Opportunity.findOneAndUpdate(
        {
          startup: startup._id,
          title: `${startup.name} — Hiring Mention (Unconfirmed)`,
          sourceUrl: startup.website,
        },
        {
          $set: {
            roleCategory: 'AI Engineer',
            description: hiringSignalText.slice(0, 350),
            location: startup.location || 'Unspecified',
            employmentType: 'Unconfirmed',
            applicationUrl: null,
            verificationStatus: 'Unconfirmed Signal',
            stack: startup.technologies || [],
            discoveredAt: new Date(),
          },
        },
        { upsert: true, new: true }
      );
      createdOrUpdated.push(doc);
    }

    return createdOrUpdated;
  },
};
