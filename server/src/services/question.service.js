import mongoose from 'mongoose';
import FarmerQuestion from '../models/FarmerQuestion.js';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { attachImagesToScope } from './upload.service.js';

export async function createFarmerQuestion(farmer, payload) {
  const user = await User.findById(farmer.id).select('name');
  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', 'Farmer account not found.');
  }

  const question = await FarmerQuestion.create({
    farmerId: farmer.id,
    farmerName: user.name,
    crop: payload.crop,
    district: payload.district || '',
    title: payload.title,
    description: payload.description,
    imageIds: [],
    status: 'Pending'
  });

  if (payload.imageIds && payload.imageIds.length > 0) {
    try {
      const attachedIds = await attachImagesToScope(
        farmer.id,
        payload.imageIds,
        'question',
        question._id
      );
      question.imageIds = attachedIds;
      await question.save();
    } catch (err) {
      await FarmerQuestion.deleteOne({ _id: question._id });
      throw err;
    }
  }

  return question.toSafeDTO();
}

export async function listQuestionsForActor(actor, { status } = {}) {
  const filter = {};
  if (actor.role === 'farmer') {
    filter.farmerId = actor.id;
  } else if (actor.role === 'mentor') {
    filter.assignedMentorId = actor.id;
  } else if (actor.role !== 'admin') {
    throw new AppError(403, 'FORBIDDEN_ROLE', 'You cannot view farmer questions.');
  }

  if (status && status !== 'All') {
    filter.status = status;
  }

  const rows = await FarmerQuestion.find(filter).sort({ updatedAt: -1 }).limit(50);
  return rows.map((q) => q.toSafeDTO());
}

export async function getQuestionByIdForActor(questionId, actor) {
  if (!mongoose.isValidObjectId(questionId)) {
    throw new AppError(404, 'QUESTION_NOT_FOUND', 'Question not found.');
  }

  const question = await FarmerQuestion.findById(questionId);
  if (!question) {
    throw new AppError(404, 'QUESTION_NOT_FOUND', 'Question not found.');
  }

  const isOwner = actor.role === 'farmer' && String(question.farmerId) === String(actor.id);
  const isAssignedMentor =
    actor.role === 'mentor' &&
    question.assignedMentorId &&
    String(question.assignedMentorId) === String(actor.id);
  const isAdmin = actor.role === 'admin';

  if (!isOwner && !isAssignedMentor && !isAdmin) {
    throw new AppError(403, 'FORBIDDEN_QUESTION_ACCESS', 'You do not have access to this question.');
  }

  return question.toSafeDTO();
}

export async function addQuestionResponse(questionId, actor, { text }) {
  if (!mongoose.isValidObjectId(questionId)) {
    throw new AppError(404, 'QUESTION_NOT_FOUND', 'Question not found.');
  }

  const question = await FarmerQuestion.findById(questionId);
  if (!question) {
    throw new AppError(404, 'QUESTION_NOT_FOUND', 'Question not found.');
  }

  if (actor.role === 'mentor') {
    if (!question.assignedMentorId || String(question.assignedMentorId) !== String(actor.id)) {
      throw new AppError(
        403,
        'MENTOR_NOT_ASSIGNED',
        'Only the assigned Agriculture Mentor can respond to this question.'
      );
    }
    question.responses.push({
      authorId: actor.id,
      authorName: actor.name,
      authorRole: 'mentor',
      text,
      kind: 'mentor_reply'
    });
    if (question.status === 'Pending') {
      question.status = 'Under Review';
    }
  } else if (actor.role === 'farmer') {
    if (String(question.farmerId) !== String(actor.id)) {
      throw new AppError(403, 'FORBIDDEN_QUESTION_ACCESS', 'You can only reply to your own questions.');
    }
    question.responses.push({
      authorId: actor.id,
      authorName: actor.name,
      authorRole: 'farmer',
      text,
      kind: 'farmer_followup'
    });
  } else {
    throw new AppError(
      403,
      'FORBIDDEN_ROLE',
      'Only the assigned Agriculture Mentor or owning Farmer can post responses.'
    );
  }

  await question.save();
  return question.toSafeDTO();
}

export async function updateQuestionStatusByMentor(questionId, mentor, { status }) {
  if (!mongoose.isValidObjectId(questionId)) {
    throw new AppError(404, 'QUESTION_NOT_FOUND', 'Question not found.');
  }

  const question = await FarmerQuestion.findById(questionId);
  if (!question) {
    throw new AppError(404, 'QUESTION_NOT_FOUND', 'Question not found.');
  }

  if (!question.assignedMentorId || String(question.assignedMentorId) !== String(mentor.id)) {
    throw new AppError(
      403,
      'MENTOR_NOT_ASSIGNED',
      'Only the assigned Agriculture Mentor can update this question status.'
    );
  }

  question.status = status;
  await question.save();
  return question.toSafeDTO();
}
