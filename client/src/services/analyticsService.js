import apiClient from './apiClient';
import { mapStartupFromApi } from './mappers';

export const analyticsService = {
  async getOverview() {
    const res = await apiClient.get('/analytics/overview');
    const data = res.data.data;
    return {
      ...data,
      recentStartups: (data.recentStartups || []).map(mapStartupFromApi),
    };
  },
};
