import apiClient from './apiClient';
import { mapStartupFromApi } from './mappers';

export const startupService = {
  async getStartups(params = {}) {
    const res = await apiClient.get('/startups', { params });
    const items = (res.data.data || []).map(mapStartupFromApi);
    return {
      items,
      pagination: res.data.meta?.pagination || {
        page: 1,
        limit: 12,
        total: items.length,
        totalPages: 1,
      },
    };
  },

  async getStartupById(id) {
    const res = await apiClient.get(`/startups/${id}`);
    return mapStartupFromApi(res.data.data);
  },

  async enrichStartup(id) {
    const res = await apiClient.post(`/startups/${id}/enrich`);
    const payload = res.data.data;
    return {
      startup: mapStartupFromApi({
        ...payload.startup,
        contacts: payload.contacts || [],
      }),
      error: payload.error || null,
    };
  },

  async runDiscovery(filters) {
    const res = await apiClient.post('/discovery/run', filters);
    const payload = res.data.data;
    return {
      run: payload.run,
      startups: (payload.startups || []).map(mapStartupFromApi),
    };
  },

  async getDiscoveryRuns(params = {}) {
    const res = await apiClient.get('/discovery/runs', { params });
    return {
      items: res.data.data || [],
      pagination: res.data.meta?.pagination,
    };
  },
};
