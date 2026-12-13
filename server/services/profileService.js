import { User } from '../models/User.js';
import { ApiError } from '../utils/apiHelpers.js';

export function calculateProfileCompleteness(userDoc) {
  const profile = userDoc?.profile || {};
  const checks = [
    Boolean(userDoc?.name?.trim()),
    Boolean(userDoc?.email?.trim()),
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

  const completed = checks.filter(Boolean).length;
  return Math.round((completed / checks.length) * 100);
}

export const profileService = {
  async getProfile(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new ApiError(404, 'User not found.');
    }

    return {
      user: user.toJSON(),
      completeness: calculateProfileCompleteness(user),
    };
  },

  async updateProfile(userId, payload) {
    const user = await User.findById(userId);
    if (!user) {
      throw new ApiError(404, 'User not found.');
    }

    const { name, ...profileFields } = payload;
    if (name !== undefined) {
      user.name = name;
    }

    user.profile = {
      ...(user.profile?.toObject ? user.profile.toObject() : user.profile || {}),
      ...profileFields,
    };

    await user.save();

    return {
      user: user.toJSON(),
      completeness: calculateProfileCompleteness(user),
    };
  },
};
