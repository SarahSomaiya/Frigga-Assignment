import { Router } from 'express';
import {
  runDiscovery,
  listDiscoveryRuns,
  getDiscoveryRunById,
} from '../controllers/discoveryController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { heavyOperationLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { runDiscoveryBodySchema } from '../validators/discoveryValidator.js';
import { idParamSchema, paginationQuerySchema } from '../validators/commonValidator.js';

const router = Router();

router.use(requireAuth);
router.post('/run', heavyOperationLimiter, validateRequest({ body: runDiscoveryBodySchema }), runDiscovery);
router.get('/runs', validateRequest({ query: paginationQuerySchema }), listDiscoveryRuns);
router.get('/runs/:id', validateRequest({ params: idParamSchema }), getDiscoveryRunById);

export default router;
