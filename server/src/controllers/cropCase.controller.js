import {
  createCropCase,
  getCropCaseDetail,
  listFarmerCropCases,
  postCropCaseMessage,
  runCropCaseAssessment
} from '../services/cropDoctor.service.js';
import { sendSuccess } from '../utils/response.js';

export async function createCase(req, res, next) {
  try {
    const cropCase = await createCropCase(req.user, req.validatedBody);
    return sendSuccess(res, 201, { cropCase });
  } catch (err) {
    return next(err);
  }
}

export async function listCases(req, res, next) {
  try {
    const cases = await listFarmerCropCases(req.user.id);
    return sendSuccess(res, 200, { cases });
  } catch (err) {
    return next(err);
  }
}

export async function getCase(req, res, next) {
  try {
    const detail = await getCropCaseDetail(req.params.id, req.user.id);
    return sendSuccess(res, 200, detail);
  } catch (err) {
    return next(err);
  }
}

export async function assessCase(req, res, next) {
  try {
    const result = await runCropCaseAssessment(req.params.id, req.user.id);
    return sendSuccess(res, 201, result);
  } catch (err) {
    return next(err);
  }
}

export async function addCaseMessage(req, res, next) {
  try {
    const result = await postCropCaseMessage(
      req.params.id,
      req.user.id,
      req.validatedBody.text
    );
    return sendSuccess(res, 201, result);
  } catch (err) {
    return next(err);
  }
}
