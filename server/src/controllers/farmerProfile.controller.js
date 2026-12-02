import { getFarmerProfile, upsertFarmerProfile } from '../services/farmerProfile.service.js';
import { sendSuccess } from '../utils/response.js';

export async function getMyProfile(req, res, next) {
  try {
    const result = await getFarmerProfile(req.user.id);
    return sendSuccess(res, 200, result);
  } catch (err) {
    return next(err);
  }
}

export async function updateMyProfile(req, res, next) {
  try {
    const result = await upsertFarmerProfile(req.user.id, req.validatedBody);
    return sendSuccess(res, 200, result);
  } catch (err) {
    return next(err);
  }
}
