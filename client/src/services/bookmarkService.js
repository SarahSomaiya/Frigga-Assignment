import apiClient from './apiClient';
import { mapStartupFromApi } from './mappers';

export const bookmarkService = {
  async getBookmarks() {
    const res = await apiClient.get('/bookmarks');
    return (res.data.data || []).map((entry) => ({
      bookmarkId: entry.bookmarkId,
      bookmarkedAt: entry.bookmarkedAt,
      startup: mapStartupFromApi(entry.startup),
    }));
  },

  async addBookmark(startupId) {
    const res = await apiClient.post(`/bookmarks/${startupId}`);
    return res.data.data;
  },

  async removeBookmark(startupId) {
    const res = await apiClient.delete(`/bookmarks/${startupId}`);
    return res.data.data;
  },
};
