import { Router } from 'express';
import {
  getBookmarks,
  addBookmark,
  removeBookmark,
} from '../controllers/bookmarkController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { startupIdParamSchema } from '../validators/commonValidator.js';

const router = Router();

router.use(requireAuth);
router.get('/', getBookmarks);
router.post('/:startupId', validateRequest({ params: startupIdParamSchema }), addBookmark);
router.delete('/:startupId', validateRequest({ params: startupIdParamSchema }), removeBookmark);

export default router;
