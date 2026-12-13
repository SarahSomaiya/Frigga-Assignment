import { Router } from 'express';
import { z } from 'zod';
import {
  listStartups,
  getStartupById,
  enrichStartup,
} from '../controllers/startupController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { heavyOperationLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { idParamSchema, paginationQuerySchema } from '../validators/commonValidator.js';

const startupsQuerySchema = paginationQuerySchema.extend({
  search: z.string().optional(),
  industry: z.string().optional(),
  country: z.string().optional(),
  careers: z.enum(['All', 'Available', 'None']).optional(),
  contact: z.enum(['All', 'Available', 'Not Listed']).optional(),
  sortField: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

const router = Router();

router.use(requireAuth);
router.get('/', validateRequest({ query: startupsQuerySchema }), listStartups);
router.get('/:id', validateRequest({ params: idParamSchema }), getStartupById);
router.post('/:id/enrich', heavyOperationLimiter, validateRequest({ params: idParamSchema }), enrichStartup);

export default router;
