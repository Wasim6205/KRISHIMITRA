import { Router } from 'express';
import multer from 'multer';
import { serveImage, uploadImage } from '../controllers/upload.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { AppError } from '../utils/AppError.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }
});

function handleMulterUpload(req, res, next) {
  upload.single('image')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(new AppError(400, 'IMAGE_TOO_LARGE', 'Image size must be 5 MB or less.'));
      }
      return next(new AppError(400, 'UPLOAD_ERROR', err.message));
    }
    if (err) return next(err);
    return next();
  });
}

const router = Router();

router.post('/crop-images', requireAuth, handleMulterUpload, uploadImage);
router.get('/crop-images/:id', requireAuth, serveImage);

export default router;
