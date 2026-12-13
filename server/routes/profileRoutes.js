import { Router } from 'express';
import { getProfile, updateProfile } from '../controllers/profileController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { updateProfileBodySchema } from '../validators/profileValidator.js';

const router = Router();

router.use(requireAuth);
router.get('/', getProfile);
router.put('/', validateRequest({ body: updateProfileBodySchema }), updateProfile);

export default router;
