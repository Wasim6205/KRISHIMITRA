import { AppError } from '../utils/AppError.js';
import { sendError } from '../utils/response.js';

export function notFoundHandler(req, res) {
  return sendError(res, 404, 'NOT_FOUND', `Route not found: ${req.method} ${req.originalUrl}`);
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return sendError(res, err.statusCode, err.code, err.message, err.fields);
  }

  // Mongoose duplicate key
  if (err?.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'identifier';
    return sendError(res, 409, 'CONFLICT', 'Resource already exists.', {
      [field]: 'Already registered'
    });
  }

  // Mongoose validation error
  if (err?.name === 'ValidationError') {
    const fields = {};
    for (const [key, val] of Object.entries(err.errors || {})) {
      fields[key] = val.message;
    }
    return sendError(res, 400, 'VALIDATION_ERROR', 'Validation failed.', fields);
  }

  // Malformed JSON body
  if (err?.type === 'entity.parse.failed') {
    return sendError(res, 400, 'INVALID_JSON', 'Malformed JSON request body.');
  }

  if (process.env.NODE_ENV !== 'test') {
    console.error('[KrishiMitra API Error]', err);
  }

  return sendError(res, 500, 'INTERNAL_ERROR', 'An unexpected server error occurred.');
}
