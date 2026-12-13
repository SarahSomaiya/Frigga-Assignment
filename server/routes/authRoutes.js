import { Router } from 'express';
import { register, login, getMe } from '../controllers/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { registerBodySchema, loginBodySchema } from '../validators/authValidator.js';

const router = Router();

router.post('/register', authRateLimiter, validateRequest({ body: registerBodySchema }), register);
router.post('/login', authRateLimiter, validateRequest({ body: loginBodySchema }), login);
router.get('/me', requireAuth, getMe);

export default router;
