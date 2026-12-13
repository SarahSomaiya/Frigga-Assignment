import { Router } from 'express';
import { z } from 'zod';
import {
  listOpportunities,
  getOpportunityById,
} from '../controllers/opportunityController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { idParamSchema, paginationQuerySchema } from '../validators/commonValidator.js';

const opportunitiesQuerySchema = paginationQuerySchema.extend({
  search: z.string().optional(),
  roleCategory: z.string().optional(),
  verificationStatus: z.string().optional(),
  startupId: z.string().optional(),
});

const router = Router();

router.use(requireAuth);
router.get('/', validateRequest({ query: opportunitiesQuerySchema }), listOpportunities);
router.get('/:id', validateRequest({ params: idParamSchema }), getOpportunityById);

export default router;
