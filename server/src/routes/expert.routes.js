import { Router } from 'express';
import { getExperts, getSlots } from '../controllers/consultation.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.use(requireAuth);

router.get('/', getExperts);
router.get('/:id/slots', getSlots);

export default router;
