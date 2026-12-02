import mongoose from 'mongoose';
import CropCase from '../models/CropCase.js';
import AiAssessment from '../models/AiAssessment.js';
import CaseMessage from '../models/CaseMessage.js';
import FarmerProfile from '../models/FarmerProfile.js';
import UploadedImage from '../models/UploadedImage.js';
import {
  generateFollowUpReply,
  generatePreliminaryAssessment
} from '../adapters/aiDoctor.adapter.js';
import { readCropImageBuffer } from '../adapters/storage.adapter.js';
import { attachImagesToScope } from './upload.service.js';
import { AppError } from '../utils/AppError.js';

export async function createCropCase(farmer, payload) {
  const profile = await FarmerProfile.findOne({ userId: farmer.id }).lean();

  const cropCase = await CropCase.create({
    farmerId: farmer.id,
    crop: payload.crop,
    location: {
      state: payload.state || profile?.state || '',
      district: payload.district || profile?.district || ''
    },
    description: payload.description,
    imageIds: [],
    status: 'open'
  });

  if (payload.imageIds?.length) {
    try {
      const attached = await attachImagesToScope(
        farmer.id,
        payload.imageIds,
        'crop_case',
        cropCase._id
      );
      cropCase.imageIds = attached;
      await cropCase.save();
    } catch (err) {
      await CropCase.deleteOne({ _id: cropCase._id });
      throw err;
    }
  }

  return cropCase.toSafeDTO();
}

export async function listFarmerCropCases(farmerId) {
  const cases = await CropCase.find({ farmerId }).sort({ createdAt: -1 }).limit(30);
  return cases.map((c) => c.toSafeDTO());
}

export async function getCropCaseDetail(caseId, farmerId) {
  if (!mongoose.isValidObjectId(caseId)) {
    throw new AppError(404, 'CASE_NOT_FOUND', 'Crop case not found.');
  }

  const cropCase = await CropCase.findById(caseId);
  if (!cropCase) {
    throw new AppError(404, 'CASE_NOT_FOUND', 'Crop case not found.');
  }
  if (String(cropCase.farmerId) !== String(farmerId)) {
    throw new AppError(403, 'FORBIDDEN_CASE_ACCESS', 'You can only view your own crop cases.');
  }

  const [assessments, messages] = await Promise.all([
    AiAssessment.find({ caseId }).sort({ createdAt: -1 }),
    CaseMessage.find({ caseId }).sort({ createdAt: 1 })
  ]);

  return {
    cropCase: cropCase.toSafeDTO(),
    assessments: assessments.map((a) => a.toSafeDTO()),
    messages: messages.map((m) => m.toSafeDTO())
  };
}

export async function runCropCaseAssessment(caseId, farmerId) {
  if (!mongoose.isValidObjectId(caseId)) {
    throw new AppError(404, 'CASE_NOT_FOUND', 'Crop case not found.');
  }

  const cropCase = await CropCase.findById(caseId);
  if (!cropCase) {
    throw new AppError(404, 'CASE_NOT_FOUND', 'Crop case not found.');
  }
  if (String(cropCase.farmerId) !== String(farmerId)) {
    throw new AppError(403, 'FORBIDDEN_CASE_ACCESS', 'You can only assess your own crop cases.');
  }

  const imagePayloads = [];
  if (cropCase.imageIds?.length && process.env.NODE_ENV !== 'test') {
    const imgs = await UploadedImage.find({ _id: { $in: cropCase.imageIds } });
    for (const img of imgs.slice(0, 2)) {
      try {
        const buf = await readCropImageBuffer(img);
        imagePayloads.push({
          mimeType: img.mimeType,
          base64: buf.toString('base64')
        });
      } catch {
        // Skip unreadable image bytes cleanly
      }
    }
  }

  const generated = await generatePreliminaryAssessment({
    crop: cropCase.crop,
    location: cropCase.location,
    description: cropCase.description,
    hasImages: (cropCase.imageIds || []).length > 0,
    imagePayloads
  });

  const assessment = await AiAssessment.create({
    caseId: cropCase._id,
    ...generated
  });

  cropCase.status =
    generated.safetyStatus === 'escalate_to_mentor'
      ? 'escalated'
      : generated.safetyStatus === 'needs_more_info'
        ? 'needs_info'
        : 'assessed';
  await cropCase.save();

  await CaseMessage.create({
    caseId: cropCase._id,
    authorType: 'assistant',
    text: generated.uncertaintyNote,
    assessmentId: assessment._id,
    sources: generated.sources
  });

  return {
    cropCase: cropCase.toSafeDTO(),
    assessment: assessment.toSafeDTO()
  };
}

export async function postCropCaseMessage(caseId, farmerId, text) {
  if (!mongoose.isValidObjectId(caseId)) {
    throw new AppError(404, 'CASE_NOT_FOUND', 'Crop case not found.');
  }

  const cropCase = await CropCase.findById(caseId);
  if (!cropCase) {
    throw new AppError(404, 'CASE_NOT_FOUND', 'Crop case not found.');
  }
  if (String(cropCase.farmerId) !== String(farmerId)) {
    throw new AppError(403, 'FORBIDDEN_CASE_ACCESS', 'You can only message your own crop cases.');
  }

  const farmerMsg = await CaseMessage.create({
    caseId: cropCase._id,
    authorType: 'farmer',
    text
  });

  const latestAssessment = await AiAssessment.findOne({ caseId: cropCase._id }).sort({
    createdAt: -1
  });

  const reply = await generateFollowUpReply({
    cropCase,
    latestAssessment,
    userQuestion: text
  });

  const assistantMsg = await CaseMessage.create({
    caseId: cropCase._id,
    authorType: 'assistant',
    text: reply.text,
    sources: reply.sources
  });

  return {
    messages: [farmerMsg.toSafeDTO(), assistantMsg.toSafeDTO()]
  };
}
