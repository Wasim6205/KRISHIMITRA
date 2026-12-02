import { Router } from 'express';
import authRoutes from './auth.routes.js';
import farmerRoutes from './farmer.routes.js';
import articleRoutes from './article.routes.js';
import mandiRoutes from './mandi.routes.js';
import uploadRoutes from './upload.routes.js';
import questionRoutes from './question.routes.js';
import adminRoutes from './admin.routes.js';
import cropCaseRoutes from './cropCase.routes.js';
import productRoutes from './product.routes.js';
import cropLotRoutes from './cropLot.routes.js';
import expertRoutes from './expert.routes.js';
import consultationRoutes from './consultation.routes.js';
import { sendSuccess } from '../utils/response.js';

const router = Router();

router.get('/health', (_req, res) => {
  return sendSuccess(res, 200, {
    status: 'ok',
    service: 'krishimitra-api',
    version: 'v1'
  });
});

router.use('/auth', authRoutes);
router.use('/farmer', farmerRoutes);
router.use('/articles', articleRoutes);
router.use('/mandi-prices', mandiRoutes);
router.use('/uploads', uploadRoutes);
router.use('/questions', questionRoutes);
router.use('/admin', adminRoutes);
router.use('/crop-cases', cropCaseRoutes);
router.use('/products', productRoutes);
router.use('/crop-lots', cropLotRoutes);
router.use('/experts', expertRoutes);
router.use('/consultations', consultationRoutes);

export default router;
