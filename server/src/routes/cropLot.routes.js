import { Router } from 'express';
import {
  acceptBid,
  createLot,
  getBids,
  getLot,
  getLots,
  submitBid
} from '../controllers/cropBidding.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import {
  acceptBidSchema,
  createBidSchema,
  createCropLotSchema
} from '../validators/cropBidding.validator.js';

const router = Router();

router.use(requireAuth);

router.post('/', requireRole('farmer'), validateBody(createCropLotSchema), createLot);
router.get('/', requireRole('farmer', 'buyer', 'admin'), getLots);
router.get('/:id', requireRole('farmer', 'buyer', 'admin'), getLot);
router.post('/:id/bids', requireRole('buyer'), validateBody(createBidSchema), submitBid);
router.get('/:id/bids', requireRole('farmer', 'buyer'), getBids);
router.post('/:id/accept', requireRole('farmer'), validateBody(acceptBidSchema), acceptBid);

export default router;
