import { profileService } from '../services/profileService.js';
import { asyncHandler, sendSuccess } from '../utils/apiHelpers.js';

export const getProfile = asyncHandler(async (req, res) => {
  const result = await profileService.getProfile(req.user._id);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Developer profile fetched.',
    data: result,
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const result = await profileService.updateProfile(req.user._id, req.body);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Developer profile updated.',
    data: result,
  });
});
