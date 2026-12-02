import { Router } from 'express';
import {
  getReports,
  getUsers,
  patchQuestionAssignment,
  patchUser,
  postArticle,
  postMandiRecord
} from '../controllers/admin.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import {
  adminAssignQuestionSchema,
  adminCreateArticleSchema,
  adminCreateMandiSchema,
  adminUpdateUserSchema
} from '../validators/admin.validator.js';

const router = Router();

router.use(requireAuth, requireRole('admin'));

router.get('/users', getUsers);
router.patch('/users/:id', validateBody(adminUpdateUserSchema), patchUser);
router.patch('/questions/:id/assignment', validateBody(adminAssignQuestionSchema), patchQuestionAssignment);
router.get('/reports', getReports);
router.post('/articles', validateBody(adminCreateArticleSchema), postArticle);
router.post('/mandi-records', validateBody(adminCreateMandiSchema), postMandiRecord);

export default router;
