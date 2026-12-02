import { Router } from 'express';
import { getMyProfile, updateMyProfile } from '../controllers/farmerProfile.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import { updateFarmerProfileSchema } from '../validators/farmerProfile.validator.js';

const router = Router();

router.use(requireAuth, requireRole('farmer'));

router.get('/profile', getMyProfile);
router.patch('/profile', validateBody(updateFarmerProfileSchema), updateMyProfile);

export default router;
