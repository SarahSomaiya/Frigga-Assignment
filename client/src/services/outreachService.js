import apiClient from './apiClient';
import { mapDraftFromApi } from './mappers';

export const outreachService = {
  async generateDraft({ startupId, purpose, tone }) {
    const res = await apiClient.post('/outreach/generate', {
      startupId,
      purpose,
      tone,
    });
    return mapDraftFromApi(res.data.data);
  },

  async listDrafts() {
    const res = await apiClient.get('/outreach');
    return (res.data.data || []).map(mapDraftFromApi);
  },

  async updateDraft(id, payload) {
    const res = await apiClient.put(`/outreach/${id}`, payload);
    return mapDraftFromApi(res.data.data);
  },

  async updateDraftStatus(id, status) {
    const res = await apiClient.patch(`/outreach/${id}/status`, { status });
    return mapDraftFromApi(res.data.data);
  },

  async deleteDraft(id) {
    await apiClient.delete(`/outreach/${id}`);
  },
};
