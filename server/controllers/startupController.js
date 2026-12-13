import { startupService } from '../services/startupService.js';
import { enrichmentService } from '../services/enrichmentService.js';
import { asyncHandler, sendSuccess } from '../utils/apiHelpers.js';

export const listStartups = asyncHandler(async (req, res) => {
  const result = await startupService.listStartups({
    userId: req.user._id,
    search: req.query.search || '',
    industry: req.query.industry || 'All',
    country: req.query.country || 'All',
    careers: req.query.careers || 'All',
    contact: req.query.contact || 'All',
    sortField: req.query.sortField || 'discoveredAt',
    sortOrder: req.query.sortOrder || 'desc',
    page: req.query.page,
    limit: req.query.limit,
  });

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Startups retrieved.',
    data: result.items,
    meta: { pagination: result.pagination },
  });
});

export const getStartupById = asyncHandler(async (req, res) => {
  const startup = await startupService.getStartupById(req.params.id, req.user._id);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Startup intelligence retrieved.',
    data: startup,
  });
});

export const enrichStartup = asyncHandler(async (req, res) => {
  const result = await enrichmentService.enrichStartup(req.params.id);
  return sendSuccess(res, {
    statusCode: 200,
    message: result.error
      ? `Enrichment finished with issues: ${result.error}`
      : 'Startup enrichment completed.',
    data: result,
  });
});
