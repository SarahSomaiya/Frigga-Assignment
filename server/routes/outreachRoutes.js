import { Router } from 'express';
import {
  generateOutreach,
  listOutreachDrafts,
  updateOutreachDraft,
  updateOutreachStatus,
  deleteOutreachDraft,
} from '../controllers/outreachController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { heavyOperationLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  generateOutreachBodySchema,
  updateOutreachBodySchema,
  updateOutreachStatusBodySchema,
} from '../validators/outreachValidator.js';
import { idParamSchema } from '../validators/commonValidator.js';

const router = Router();

router.use(requireAuth);
router.post('/generate', heavyOperationLimiter, validateRequest({ body: generateOutreachBodySchema }), generateOutreach);
router.get('/', listOutreachDrafts);
router.put('/:id', validateRequest({ params: idParamSchema, body: updateOutreachBodySchema }), updateOutreachDraft);
router.patch('/:id/status', validateRequest({ params: idParamSchema, body: updateOutreachStatusBodySchema }), updateOutreachStatus);
router.delete('/:id', validateRequest({ params: idParamSchema }), deleteOutreachDraft);

export default router;
