import { opportunityService } from '../services/opportunityService.js';
import { asyncHandler, sendSuccess } from '../utils/apiHelpers.js';

export const listOpportunities = asyncHandler(async (req, res) => {
  const result = await opportunityService.listOpportunities({
    search: req.query.search || '',
    roleCategory: req.query.roleCategory || 'All',
    verificationStatus: req.query.verificationStatus || 'All',
    startupId: req.query.startupId || '',
    page: req.query.page,
    limit: req.query.limit,
  });

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Opportunities retrieved.',
    data: result.items,
    meta: {
      breakdown: result.breakdown,
      pagination: result.pagination,
    },
  });
});

export const getOpportunityById = asyncHandler(async (req, res) => {
  const opportunity = await opportunityService.getOpportunityById(req.params.id);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Opportunity retrieved.',
    data: opportunity,
  });
});
