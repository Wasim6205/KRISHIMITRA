import { Router } from 'express';
import authRoutes from './auth.routes.js';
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

export default router;
