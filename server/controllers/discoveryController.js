import { discoveryService } from '../services/discoveryService.js';
import { asyncHandler, sendSuccess } from '../utils/apiHelpers.js';

export const runDiscovery = asyncHandler(async (req, res) => {
  const result = await discoveryService.runDiscovery({
    userId: req.user._id,
    triggerType: 'manual',
    filters: {
      query: req.body.query,
      industry: req.body.industry,
      country: req.body.country,
      technologies: req.body.technologies,
      maxResults: req.body.maxResults,
    },
    enrichDiscovered: req.body.enrichDiscovered,
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Discovery run finished.',
    data: result,
  });
});

export const listDiscoveryRuns = asyncHandler(async (req, res) => {
  const result = await discoveryService.listRuns({
    page: req.query.page,
    limit: req.query.limit,
  });
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Discovery runs retrieved.',
    data: result.items,
    meta: { pagination: result.pagination },
  });
});

export const getDiscoveryRunById = asyncHandler(async (req, res) => {
  const run = await discoveryService.getRunById(req.params.id);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Discovery run retrieved.',
    data: run,
  });
});
