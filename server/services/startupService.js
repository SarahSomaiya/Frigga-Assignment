import { Startup } from '../models/Startup.js';
import { Contact } from '../models/Contact.js';
import { Opportunity } from '../models/Opportunity.js';
import { Bookmark } from '../models/Bookmark.js';
import { ApiError } from '../utils/apiHelpers.js';

export const startupService = {
  async listStartups({
    userId = null,
    search = '',
    industry = 'All',
    country = 'All',
    careers = 'All',
    contact = 'All',
    sortField = 'discoveredAt',
    sortOrder = 'desc',
    page = 1,
    limit = 12,
  } = {}) {
    const query = {};

    if (industry && industry !== 'All') {
      query.industry = industry;
    }
    if (country && country !== 'All') {
      query.country = country;
    }
    if (careers === 'Available') {
      query.careersUrl = { $ne: null };
    } else if (careers === 'None') {
      query.careersUrl = null;
    }
    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [
        { name: regex },
        { description: regex },
        { tagline: regex },
        { location: regex },
        { normalizedDomain: regex },
        { technologies: regex },
      ];
    }

    const emailContacts = await Contact.distinct('startup', { type: 'email' });
    const emailStartupSet = new Set(emailContacts.map((id) => String(id)));

    if (contact === 'Available') {
      query._id = { $in: emailContacts };
    } else if (contact === 'Not Listed') {
      query._id = { $nin: emailContacts };
    }

    const allowedSortFields = new Set([
      'name',
      'industry',
      'location',
      'discoveredAt',
      'enrichmentStatus',
    ]);
    const safeSortField = allowedSortFields.has(sortField) ? sortField : 'discoveredAt';
    const safeDirection = sortOrder === 'asc' ? 1 : -1;

    const skip = (page - 1) * limit;
    const [items, total, userBookmarks] = await Promise.all([
      Startup.find(query)
        .sort({ [safeSortField]: safeDirection })
        .skip(skip)
        .limit(limit)
        .lean(),
      Startup.countDocuments(query),
      userId ? Bookmark.find({ user: userId }).select('startup').lean() : Promise.resolve([]),
    ]);

    const bookmarkedSet = new Set(userBookmarks.map((b) => String(b.startup)));

    const enrichedItems = items.map((s) => ({
      ...s,
      hasCareersPage: Boolean(s.careersUrl),
      hasPublicContact: emailStartupSet.has(String(s._id)) || Boolean(s.contactPageUrl),
      isBookmarked: bookmarkedSet.has(String(s._id)),
    }));

    return {
      items: enrichedItems,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  },

  async getStartupById(startupId, userId = null) {
    const startup = await Startup.findById(startupId).lean();
    if (!startup) {
      throw new ApiError(404, 'Startup not found.');
    }

    const [contacts, opportunities, bookmark] = await Promise.all([
      Contact.find({ startup: startupId }).sort({ discoveredAt: -1 }).lean(),
      Opportunity.find({ startup: startupId }).sort({ discoveredAt: -1 }).lean(),
      userId ? Bookmark.findOne({ user: userId, startup: startupId }).lean() : Promise.resolve(null),
    ]);

    return {
      ...startup,
      hasCareersPage: Boolean(startup.careersUrl),
      hasPublicContact: contacts.some((c) => c.type === 'email' || c.type === 'contact_page'),
      isBookmarked: Boolean(bookmark),
      contacts,
      opportunities,
    };
  },
};
