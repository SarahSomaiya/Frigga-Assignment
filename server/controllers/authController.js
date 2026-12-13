import { authService } from '../services/authService.js';
import { asyncHandler, sendSuccess } from '../utils/apiHelpers.js';

export const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Account registered successfully.',
    data: result,
  });
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Authenticated successfully.',
    data: result,
  });
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.user._id);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Current user fetched.',
    data: { user },
  });
});
