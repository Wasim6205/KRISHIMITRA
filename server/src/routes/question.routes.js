import { Router } from 'express';
import {
  createQuestion,
  getQuestionDetail,
  listQuestions,
  listSampleQuestions,
  patchStatus,
  postResponse
} from '../controllers/question.controller.js';
import { bookConsultation } from '../controllers/consultation.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import {
  createQuestionSchema,
  createResponseSchema,
  updateQuestionStatusSchema
} from '../validators/question.validator.js';
import { reserveConsultationSchema } from '../validators/consultation.validator.js';

const router = Router();

router.use(requireAuth);

router.post('/', requireRole('farmer'), validateBody(createQuestionSchema), createQuestion);
router.get('/', requireRole('farmer', 'mentor', 'admin'), listQuestions);
router.get('/samples', requireRole('farmer', 'mentor', 'admin'), listSampleQuestions);
router.get('/:id', requireRole('farmer', 'mentor', 'admin'), getQuestionDetail);
router.post('/:id/responses', requireRole('farmer', 'mentor'), validateBody(createResponseSchema), postResponse);
router.patch('/:id/status', requireRole('mentor'), validateBody(updateQuestionStatusSchema), patchStatus);
router.post(
  '/:id/consultations',
  requireRole('farmer'),
  validateBody(reserveConsultationSchema),
  bookConsultation
);

export default router;
