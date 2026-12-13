import apiClient from './apiClient';
import { mapOpportunityFromApi } from './mappers';

export const opportunityService = {
  async getOpportunities(params = {}) {
    const res = await apiClient.get('/opportunities', { params });
    return {
      items: (res.data.data || []).map(mapOpportunityFromApi),
      breakdown: res.data.meta?.breakdown || { verified: 0, careers: 0, unconfirmed: 0 },
      pagination: res.data.meta?.pagination,
    };
  },

  async getOpportunityById(id) {
    const res = await apiClient.get(`/opportunities/${id}`);
    return mapOpportunityFromApi(res.data.data);
  },
};
