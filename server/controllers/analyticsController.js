import { analyticsService } from '../services/analyticsService.js';
import { asyncHandler, sendSuccess } from '../utils/apiHelpers.js';

export const getAnalyticsOverview = asyncHandler(async (req, res) => {
  const overview = await analyticsService.getOverview(req.user._id);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Analytics overview retrieved.',
    data: overview,
  });
});
