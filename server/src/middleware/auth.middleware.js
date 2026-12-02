import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { verifyAccessToken } from '../services/token.service.js';

export async function requireAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError(401, 'AUTH_REQUIRED', 'Authentication token is required.');
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      throw new AppError(401, 'AUTH_REQUIRED', 'Authentication token is required.');
    }

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch {
      throw new AppError(401, 'INVALID_TOKEN', 'Session expired or invalid. Please sign in again.');
    }

    const user = await User.findById(payload.sub);
    if (!user) {
      throw new AppError(401, 'INVALID_TOKEN', 'User account no longer exists.');
    }

    if (user.accountStatus !== 'active') {
      throw new AppError(403, 'ACCOUNT_INACTIVE', 'Your account is not active.');
    }

    req.user = user.toSafeDTO();
    return next();
  } catch (err) {
    return next(err);
  }
}
