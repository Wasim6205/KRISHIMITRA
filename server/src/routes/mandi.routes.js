import { Router } from 'express';
import { getMandiPrices } from '../controllers/mandi.controller.js';

const router = Router();

router.get('/', getMandiPrices);

export default router;
