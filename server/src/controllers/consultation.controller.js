import {
  confirmConsultationPayment,
  createConsultationPaymentOrder,
  getExpertSlots,
  joinConsultationRoom,
  listConsultationsForActor,
  listVerifiedExperts,
  reserveConsultation,
  submitConsultationSummary
} from '../services/consultation.service.js';
import { sendSuccess } from '../utils/response.js';

export async function getExperts(req, res, next) {
  try {
    const experts = await listVerifiedExperts({
      preferredLanguage: req.query.language || req.user?.preferredLanguage,
      crop: req.query.crop
    });
    return sendSuccess(res, 200, { experts });
  } catch (err) {
    return next(err);
  }
}

export async function getSlots(req, res, next) {
  try {
    const result = await getExpertSlots(req.params.id);
    return sendSuccess(res, 200, result);
  } catch (err) {
    return next(err);
  }
}

export async function bookConsultation(req, res, next) {
  try {
    const consultation = await reserveConsultation(
      req.params.id,
      req.user,
      req.validatedBody
    );
    return sendSuccess(res, 201, { consultation });
  } catch (err) {
    return next(err);
  }
}

export async function createOrder(req, res, next) {
  try {
    const order = await createConsultationPaymentOrder(req.params.id, req.user);
    return sendSuccess(res, 200, { order });
  } catch (err) {
    return next(err);
  }
}

export async function confirmPayment(req, res, next) {
  try {
    const consultation = await confirmConsultationPayment(
      req.params.id,
      req.user,
      req.validatedBody
    );
    return sendSuccess(res, 200, { consultation });
  } catch (err) {
    return next(err);
  }
}

export async function listMyConsultations(req, res, next) {
  try {
    const consultations = await listConsultationsForActor(req.user);
    return sendSuccess(res, 200, { consultations });
  } catch (err) {
    return next(err);
  }
}

export async function joinRoom(req, res, next) {
  try {
    const session = await joinConsultationRoom(req.params.id, req.user);
    return sendSuccess(res, 200, session);
  } catch (err) {
    return next(err);
  }
}

export async function postSummary(req, res, next) {
  try {
    const result = await submitConsultationSummary(
      req.params.id,
      req.user,
      req.validatedBody.summaryText
    );
    return sendSuccess(res, 200, result);
  } catch (err) {
    return next(err);
  }
}
