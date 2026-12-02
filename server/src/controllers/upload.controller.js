import { getAuthorizedCropImage, uploadCropImage } from '../services/upload.service.js';
import { sendSuccess } from '../utils/response.js';

export async function uploadImage(req, res, next) {
  try {
    const image = await uploadCropImage(req.user.id, req.file);
    return sendSuccess(res, 201, { image });
  } catch (err) {
    return next(err);
  }
}

export async function serveImage(req, res, next) {
  try {
    const { mimeType, buffer } = await getAuthorizedCropImage(req.params.id, req.user);
    res.setHeader('Content-Type', mimeType);
    res.setHeader('Cache-Control', 'private, max-age=300');
    return res.status(200).send(buffer);
  } catch (err) {
    return next(err);
  }
}
