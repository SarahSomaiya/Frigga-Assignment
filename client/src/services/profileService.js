import apiClient from './apiClient';
import { mapUserFromApi } from './mappers';

export const profileService = {
  async getProfile() {
    const res = await apiClient.get('/profile');
    return {
      user: mapUserFromApi(res.data.data.user),
      completeness: res.data.data.completeness ?? 0,
    };
  },

  async updateProfile(profilePayload) {
    const body = {
      name: profilePayload.fullName || profilePayload.name,
      headline: profilePayload.headline,
      education: profilePayload.education,
      university: profilePayload.university,
      graduationYear: profilePayload.graduationYear,
      technicalSkills: profilePayload.technicalSkills,
      programmingLanguages: profilePayload.programmingLanguages,
      projects: profilePayload.projects,
      experience: profilePayload.experience,
      careerInterests: profilePayload.careerInterests,
      preferredLocations: profilePayload.preferredLocations,
      resumeSummary: profilePayload.resumeSummary,
    };
    const res = await apiClient.put('/profile', body);
    return {
      user: mapUserFromApi(res.data.data.user),
      completeness: res.data.data.completeness ?? 0,
    };
  },

  calculateCompleteness(profile) {
    if (!profile) return 0;
    const checks = [
      Boolean(profile.fullName?.trim()),
      Boolean(profile.email?.trim()),
      Boolean(profile.education?.trim()),
      Boolean(profile.university?.trim()),
      Array.isArray(profile.technicalSkills) && profile.technicalSkills.length > 0,
      Array.isArray(profile.programmingLanguages) && profile.programmingLanguages.length > 0,
      Array.isArray(profile.projects) && profile.projects.length > 0,
      Boolean(profile.experience?.trim()),
      Array.isArray(profile.careerInterests) && profile.careerInterests.length > 0,
      Array.isArray(profile.preferredLocations) && profile.preferredLocations.length > 0,
      Boolean(profile.resumeSummary?.trim() && profile.resumeSummary.trim().length > 25),
    ];
    const passed = checks.filter(Boolean).length;
    return Math.round((passed / checks.length) * 100);
  },
};
