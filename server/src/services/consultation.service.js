import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { createRazorpayOrder, verifyRazorpaySignature } from '../adapters/payment.adapter.js';
import { createVideoJoinCredentials } from '../adapters/video.adapter.js';
import Consultation from '../models/Consultation.js';
import FarmerQuestion from '../models/FarmerQuestion.js';
import MentorProfile from '../models/MentorProfile.js';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';

function buildUpcomingDemoSlots() {
  const base = Date.now();
  const hour = 60 * 60 * 1000;
  return [
    {
      slotId: 'slot-today-1',
      startTime: new Date(base + 2 * hour),
      endTime: new Date(base + 2.5 * hour),
      isBooked: false
    },
    {
      slotId: 'slot-today-2',
      startTime: new Date(base + 4 * hour),
      endTime: new Date(base + 4.5 * hour),
      isBooked: false
    },
    {
      slotId: 'slot-tomorrow-1',
      startTime: new Date(base + 24 * hour),
      endTime: new Date(base + 24.5 * hour),
      isBooked: false
    }
  ];
}

export async function ensureSeededMentorProfiles() {
  const mentors = await User.find({ role: 'mentor', accountStatus: 'active' }).lean();
  for (const mentor of mentors) {
    const exists = await MentorProfile.findOne({ userId: mentor._id }).lean();
    if (!exists) {
      await MentorProfile.create({
        userId: mentor._id,
        mentorName: mentor.name,
        verifiedForConsultation: true,
        qualifications: 'M.Sc. Agronomy • ICAR Krishi Vigyan Kendra Advisory Panel',
        expertiseCrops: ['Wheat', 'Tomato', 'Onion', 'Soybean', 'Cotton'],
        languages: ['en', 'hi'],
        feeAmount: 149,
        currency: 'INR',
        cancellationPolicy:
          'Free cancellation up to 2 hours before slot start. Automatic release & refund if payment fails.',
        availableSlots: buildUpcomingDemoSlots()
      });
    }
  }
}

export async function listVerifiedExperts({ preferredLanguage, crop } = {}) {
  await ensureSeededMentorProfiles();

  const filter = { verifiedForConsultation: true };
  if (crop && crop !== 'All') {
    filter.expertiseCrops = new RegExp(crop.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  }

  const profiles = await MentorProfile.find(filter).sort({ mentorName: 1 });
  const dtos = profiles.map((p) => p.toSafeDTO());

  if (preferredLanguage) {
    dtos.sort((a, b) => {
      const aMatch = a.languages.includes(preferredLanguage) ? 0 : 1;
      const bMatch = b.languages.includes(preferredLanguage) ? 0 : 1;
      return aMatch - bMatch;
    });
  }

  return dtos;
}

export async function getExpertSlots(mentorUserId) {
  await ensureSeededMentorProfiles();
  if (!mongoose.isValidObjectId(mentorUserId)) {
    throw new AppError(404, 'EXPERT_NOT_FOUND', 'Expert profile not found.');
  }

  const profile = await MentorProfile.findOne({
    userId: mentorUserId,
    verifiedForConsultation: true
  });
  if (!profile) {
    throw new AppError(404, 'EXPERT_NOT_FOUND', 'Verified expert not found.');
  }

  return {
    expert: profile.toSafeDTO(),
    slots: profile.toSafeDTO().availableSlots
  };
}

export async function reserveConsultation(questionId, farmer, payload) {
  if (!mongoose.isValidObjectId(questionId) || !mongoose.isValidObjectId(payload.mentorId)) {
    throw new AppError(404, 'RESOURCE_NOT_FOUND', 'Question or expert not found.');
  }

  const question = await FarmerQuestion.findById(questionId);
  if (!question) {
    throw new AppError(404, 'QUESTION_NOT_FOUND', 'Farmer question not found.');
  }
  if (String(question.farmerId) !== String(farmer.id)) {
    throw new AppError(403, 'FORBIDDEN_QUESTION_ACCESS', 'You can only book consultations for your own questions.');
  }

  // Atomically reserve the slot so two farmers cannot book the same slot concurrently
  const reservedProfile = await MentorProfile.findOneAndUpdate(
    {
      userId: payload.mentorId,
      verifiedForConsultation: true,
      availableSlots: {
        $elemMatch: { slotId: payload.slotId, isBooked: false }
      }
    },
    {
      $set: { 'availableSlots.$.isBooked': true }
    },
    { new: true }
  );

  if (!reservedProfile) {
    throw new AppError(
      409,
      'SLOT_UNAVAILABLE',
      'This slot is already reserved or unavailable. Please choose another time slot.'
    );
  }

  const chosenSlot = reservedProfile.availableSlots.find((s) => s.slotId === payload.slotId);
  const reservationExpiresAt = new Date(Date.now() + 15 * 60 * 1000);

  const consultation = await Consultation.create({
    questionId: question._id,
    farmerId: farmer.id,
    farmerName: farmer.name,
    mentorId: reservedProfile.userId,
    mentorName: reservedProfile.mentorName,
    slotId: chosenSlot.slotId,
    slotStart: chosenSlot.startTime,
    slotEnd: chosenSlot.endTime,
    feeAmount: reservedProfile.feeAmount,
    currency: reservedProfile.currency,
    sharedContextConsent: {
      includeQuestion: true,
      includePhotos: Boolean(payload.sharedContextConsent.includePhotos),
      includePriorResponses: Boolean(payload.sharedContextConsent.includePriorResponses),
      consentedAt: new Date()
    },
    paymentStatus: 'pending',
    bookingStatus: 'reserved',
    reservationExpiresAt
  });

  return consultation.toSafeDTO();
}

export async function createConsultationPaymentOrder(consultationId, farmer) {
  if (!mongoose.isValidObjectId(consultationId)) {
    throw new AppError(404, 'CONSULTATION_NOT_FOUND', 'Consultation booking not found.');
  }
  const consultation = await Consultation.findById(consultationId);
  if (!consultation) {
    throw new AppError(404, 'CONSULTATION_NOT_FOUND', 'Consultation booking not found.');
  }
  if (String(consultation.farmerId) !== String(farmer.id)) {
    throw new AppError(403, 'FORBIDDEN_CONSULTATION_ACCESS', 'You can only pay for your own booking.');
  }
  if (consultation.bookingStatus !== 'reserved') {
    throw new AppError(400, 'BOOKING_NOT_RESERVED', 'Booking is not awaiting payment.');
  }
  return createRazorpayOrder({
    consultationId: consultation._id,
    amountInr: consultation.feeAmount
  });
}

export async function confirmConsultationPayment(
  consultationId,
  farmer,
  { idempotencyKey, simulateOutcome, razorpayOrderId, razorpayPaymentId, razorpaySignature }
) {
  if (!mongoose.isValidObjectId(consultationId)) {
    throw new AppError(404, 'CONSULTATION_NOT_FOUND', 'Consultation booking not found.');
  }

  const consultation = await Consultation.findById(consultationId);
  if (!consultation) {
    throw new AppError(404, 'CONSULTATION_NOT_FOUND', 'Consultation booking not found.');
  }

  if (String(consultation.farmerId) !== String(farmer.id)) {
    throw new AppError(403, 'FORBIDDEN_CONSULTATION_ACCESS', 'You can only confirm payment for your own booking.');
  }

  // Idempotent replay check
  if (
    consultation.bookingStatus === 'confirmed' &&
    consultation.paymentStatus === 'paid' &&
    consultation.paymentIdempotencyKey === idempotencyKey
  ) {
    return consultation.toSafeDTO();
  }

  if (consultation.bookingStatus === 'confirmed' && consultation.paymentStatus === 'paid') {
    return consultation.toSafeDTO();
  }

  if (razorpayOrderId || razorpayPaymentId || razorpaySignature) {
    const validSig = verifyRazorpaySignature({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature
    });
    if (!validSig) {
      throw new AppError(400, 'INVALID_PAYMENT_SIGNATURE', 'Payment verification signature mismatch.');
    }
  }

  if (simulateOutcome === 'failure') {
    consultation.paymentStatus = 'failed';
    consultation.bookingStatus = 'expired';
    consultation.paymentIdempotencyKey = idempotencyKey;
    await consultation.save();

    // Release slot back
    await MentorProfile.updateOne(
      { userId: consultation.mentorId, 'availableSlots.slotId': consultation.slotId },
      { $set: { 'availableSlots.$.isBooked': false } }
    );

    return consultation.toSafeDTO();
  }

  const isExpired = Date.now() > new Date(consultation.reservationExpiresAt).getTime();
  if (isExpired) {
    // Late payment after hold expiration: flag for reconciliation/refund without double-booking
    consultation.paymentStatus = 'refund_pending';
    consultation.bookingStatus = 'expired';
    consultation.paymentIdempotencyKey = idempotencyKey;
    await consultation.save();
    return consultation.toSafeDTO();
  }

  consultation.paymentRef =
    razorpayPaymentId || `SANDBOX-PAY-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  consultation.paymentIdempotencyKey = idempotencyKey;
  consultation.paymentStatus = 'paid';
  consultation.bookingStatus = 'confirmed';
  await consultation.save();

  return consultation.toSafeDTO();
}

export async function listConsultationsForActor(actor) {
  const filter = {};
  if (actor.role === 'farmer') {
    filter.farmerId = actor.id;
  } else if (actor.role === 'mentor') {
    filter.mentorId = actor.id;
  } else {
    throw new AppError(
      403,
      'FORBIDDEN_CONSULTATION_ACCESS',
      'Only farmers and participating mentors can view private consultation bookings.'
    );
  }

  const items = await Consultation.find(filter).sort({ createdAt: -1 }).limit(30);
  return items.map((c) => c.toSafeDTO());
}

export async function joinConsultationRoom(consultationId, actor) {
  if (!mongoose.isValidObjectId(consultationId)) {
    throw new AppError(404, 'CONSULTATION_NOT_FOUND', 'Consultation booking not found.');
  }

  const consultation = await Consultation.findById(consultationId);
  if (!consultation) {
    throw new AppError(404, 'CONSULTATION_NOT_FOUND', 'Consultation booking not found.');
  }

  const isFarmerParticipant =
    actor.role === 'farmer' && String(consultation.farmerId) === String(actor.id);
  const isMentorParticipant =
    actor.role === 'mentor' && String(consultation.mentorId) === String(actor.id);

  // Generic Admins and third parties are strictly blocked from private consultation rooms
  if (!isFarmerParticipant && !isMentorParticipant) {
    throw new AppError(
      403,
      'FORBIDDEN_CONSULTATION_ROOM',
      'Only the booking farmer and selected expert can join this private video call.'
    );
  }

  if (!['confirmed', 'completed'].includes(consultation.bookingStatus)) {
    throw new AppError(
      400,
      'BOOKING_NOT_CONFIRMED',
      'Payment must be confirmed before joining the video consultation.'
    );
  }

  const question = await FarmerQuestion.findById(consultation.questionId);
  if (!question) {
    throw new AppError(404, 'QUESTION_NOT_FOUND', 'Linked question not found.');
  }

  // Strictly scope shared context to consented items only
  const sharedContext = {
    questionId: String(question._id),
    crop: question.crop,
    district: question.district,
    title: question.title,
    description: question.description,
    imageUrls: consultation.sharedContextConsent.includePhotos
      ? (question.imageIds || []).map((id) => `/api/v1/uploads/crop-images/${id}`)
      : [],
    priorResponses: consultation.sharedContextConsent.includePriorResponses
      ? (question.responses || []).map((r) => ({
          authorName: r.authorName,
          authorRole: r.authorRole,
          text: r.text,
          createdAt: r.createdAt
        }))
      : []
  };

  const videoCreds = await createVideoJoinCredentials({
    consultationId: consultation._id,
    actor
  });

  return {
    consultation: consultation.toSafeDTO(),
    videoProvider: videoCreds.provider,
    roomId: videoCreds.roomId,
    roomToken: videoCreds.roomToken,
    sharedContext
  };
}

export async function submitConsultationSummary(consultationId, mentor, summaryText) {
  if (!mongoose.isValidObjectId(consultationId)) {
    throw new AppError(404, 'CONSULTATION_NOT_FOUND', 'Consultation booking not found.');
  }

  const consultation = await Consultation.findById(consultationId);
  if (!consultation) {
    throw new AppError(404, 'CONSULTATION_NOT_FOUND', 'Consultation booking not found.');
  }

  if (String(consultation.mentorId) !== String(mentor.id)) {
    throw new AppError(
      403,
      'FORBIDDEN_CONSULTATION_SUMMARY',
      'Only the assigned consultation expert can submit post-call advice.'
    );
  }

  if (!['confirmed', 'completed'].includes(consultation.bookingStatus)) {
    throw new AppError(400, 'BOOKING_NOT_CONFIRMED', 'Consultation must be confirmed first.');
  }

  const question = await FarmerQuestion.findById(consultation.questionId);
  if (!question) {
    throw new AppError(404, 'QUESTION_NOT_FOUND', 'Linked question not found.');
  }

  // Idempotent update on original question history without auto-closing the question
  const existingIdx = (question.responses || []).findIndex(
    (r) => r.consultationId && String(r.consultationId) === String(consultation._id)
  );

  if (existingIdx >= 0) {
    question.responses[existingIdx].text = summaryText;
  } else {
    question.responses.push({
      authorId: mentor.id,
      authorName: mentor.name,
      authorRole: 'mentor',
      text: summaryText,
      kind: 'video_summary',
      consultationId: consultation._id
    });
  }

  await question.save();

  consultation.summaryText = summaryText;
  consultation.summarySubmittedAt = new Date();
  consultation.bookingStatus = 'completed';
  await consultation.save();

  return {
    consultation: consultation.toSafeDTO(),
    question: question.toSafeDTO()
  };
}
