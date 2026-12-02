import { Router } from 'express';
import {
  addCaseMessage,
  assessCase,
  createCase,
  getCase,
  listCases
} from '../controllers/cropCase.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import {
  createCaseMessageSchema,
  createCropCaseSchema
} from '../validators/cropCase.validator.js';

const router = Router();

router.use(requireAuth, requireRole('farmer'));

router.post('/', validateBody(createCropCaseSchema), createCase);
router.get('/', listCases);
router.get('/:id', getCase);
router.post('/:id/assessments', assessCase);
router.post('/:id/messages', validateBody(createCaseMessageSchema), addCaseMessage);

export default router;
