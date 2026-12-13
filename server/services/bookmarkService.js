import { Bookmark } from '../models/Bookmark.js';
import { Startup } from '../models/Startup.js';
import { Contact } from '../models/Contact.js';
import { ApiError } from '../utils/apiHelpers.js';

export const bookmarkService = {
  async getUserBookmarks(userId) {
    const bookmarks = await Bookmark.find({ user: userId })
      .populate('startup')
      .sort({ createdAt: -1 })
      .lean();

    const validBookmarks = bookmarks.filter((b) => Boolean(b.startup));
    const startupIds = validBookmarks.map((b) => b.startup._id);
    const contactDocs = await Contact.distinct('startup', {
      startup: { $in: startupIds },
      type: { $in: ['email', 'contact_page'] },
    });
    const contactSet = new Set(contactDocs.map(String));

    return validBookmarks.map((b) => ({
      bookmarkId: b._id,
      bookmarkedAt: b.createdAt,
      startup: {
        ...b.startup,
        hasCareersPage: Boolean(b.startup.careersUrl),
        hasPublicContact: contactSet.has(String(b.startup._id)),
        isBookmarked: true,
      },
    }));
  },

  async addBookmark(userId, startupId) {
    const startup = await Startup.findById(startupId).lean();
    if (!startup) {
      throw new ApiError(404, 'Startup not found.');
    }

    const bookmark = await Bookmark.findOneAndUpdate(
      { user: userId, startup: startupId },
      { $setOnInsert: { user: userId, startup: startupId } },
      { upsert: true, new: true }
    ).lean();

    return bookmark;
  },

  async removeBookmark(userId, startupId) {
    const removed = await Bookmark.findOneAndDelete({
      user: userId,
      startup: startupId,
    }).lean();

    if (!removed) {
      throw new ApiError(404, 'Bookmark not found.');
    }
    return removed;
  },
};
