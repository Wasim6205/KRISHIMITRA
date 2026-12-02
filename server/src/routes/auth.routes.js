import { Router } from 'express';
import { getMe, login, register, roleCheck } from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { authRateLimiter } from '../middleware/rateLimit.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import { loginSchema, registerSchema } from '../validators/auth.validator.js';

const router = Router();

router.post('/register', authRateLimiter, validateBody(registerSchema), register);
router.post('/login', authRateLimiter, validateBody(loginSchema), login);
router.get('/me', requireAuth, getMe);

// Role guard verification routes for Slice 1 authorization checks
router.get('/roles/farmer-check', requireAuth, requireRole('farmer'), roleCheck('farmer'));
router.get('/roles/mentor-check', requireAuth, requireRole('mentor'), roleCheck('mentor'));
router.get('/roles/admin-check', requireAuth, requireRole('admin'), roleCheck('admin'));

export default router;
