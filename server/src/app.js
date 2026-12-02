import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import env from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';
import { apiRateLimiter } from './middleware/rateLimit.middleware.js';
import v1Router from './routes/index.js';
import { sendSuccess } from './utils/response.js';

const BUILTIN_ALLOWED_ORIGINS = new Set([
  'https://krishimitra-eosin.vercel.app',
  'https://krishimitra-mpi9.onrender.com'
]);

const LOCAL_DEV_ORIGIN_RE = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?$/i;
const VERCEL_PREVIEW_RE = /^https:\/\/krishimitra(?:-[a-z0-9-]+)?\.vercel\.app$/i;

export function isAllowedOrigin(origin) {
  if (!origin) return true;
  const normalized = String(origin).trim().replace(/\/+$/, '');
  if (BUILTIN_ALLOWED_ORIGINS.has(normalized)) return true;
  if (env.allowedOrigins.includes(normalized)) return true;
  if (LOCAL_DEV_ORIGIN_RE.test(normalized)) return true;
  if (VERCEL_PREVIEW_RE.test(normalized)) return true;
  return false;
}

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' }
    })
  );
  app.use(
    cors({
      origin(origin, callback) {
        return callback(null, isAllowedOrigin(origin));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization']
    })
  );
  app.use(express.json({ limit: '100kb' }));

  app.get('/', (_req, res) => {
    return sendSuccess(res, 200, {
      status: 'ok',
      service: 'krishimitra-api',
      version: 'v1'
    });
  });

  app.get('/health', (_req, res) => {
    return sendSuccess(res, 200, {
      status: 'ok',
      service: 'krishimitra-api',
      version: 'v1'
    });
  });

  app.use('/api/v1', apiRateLimiter, v1Router);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export default createApp;
