import { Router } from 'express';
import {
  confirmPayment,
  createOrder,
  joinRoom,
  listMyConsultations,
  postSummary
} from '../controllers/consultation.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import {
  confirmConsultationPaymentSchema,
  submitConsultationSummarySchema
} from '../validators/consultation.validator.js';

const router = Router();

router.use(requireAuth);

router.get('/', requireRole('farmer', 'mentor'), listMyConsultations);
router.post('/:id/create-order', requireRole('farmer'), createOrder);
router.post(
  '/:id/confirm-payment',
  requireRole('farmer'),
  validateBody(confirmConsultationPaymentSchema),
  confirmPayment
);
router.post('/:id/join', requireRole('farmer', 'mentor'), joinRoom);
router.post(
  '/:id/summary',
  requireRole('mentor'),
  validateBody(submitConsultationSummarySchema),
  postSummary
);

export default router;
