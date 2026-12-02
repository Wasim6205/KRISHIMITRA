import { getUserProfileById, loginUser, registerFarmer } from '../services/auth.service.js';
import { sendSuccess } from '../utils/response.js';

export async function register(req, res, next) {
  try {
    const result = await registerFarmer(req.validatedBody);
    return sendSuccess(res, 201, result);
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const result = await loginUser(req.validatedBody);
    return sendSuccess(res, 200, result);
  } catch (err) {
    return next(err);
  }
}

export async function getMe(req, res, next) {
  try {
    const user = await getUserProfileById(req.user.id);
    return sendSuccess(res, 200, { user });
  } catch (err) {
    return next(err);
  }
}

export function roleCheck(expectedRole) {
  return (req, res) => {
    return sendSuccess(res, 200, {
      authorized: true,
      role: req.user.role,
      expectedRole
    });
  };
}
