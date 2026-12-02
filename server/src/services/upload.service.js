import mongoose from 'mongoose';
import UploadedImage from '../models/UploadedImage.js';
import FarmerQuestion from '../models/FarmerQuestion.js';
import {
  detectImageMimeFromBuffer,
  readCropImageBuffer,
  saveCropImageBuffer
} from '../adapters/storage.adapter.js';
import { AppError } from '../utils/AppError.js';

const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export async function uploadCropImage(ownerId, file) {
  if (!file || !file.buffer) {
    throw new AppError(400, 'IMAGE_REQUIRED', 'Please choose an image file to upload.');
  }

  if (file.size > MAX_SIZE_BYTES) {
    throw new AppError(400, 'IMAGE_TOO_LARGE', 'Image size must be 5 MB or less.');
  }

  const detectedMime = detectImageMimeFromBuffer(file.buffer);
  if (!detectedMime) {
    throw new AppError(
      400,
      'INVALID_IMAGE_TYPE',
      'Only valid JPEG, PNG, or WebP crop images are supported.'
    );
  }

  const saved = await saveCropImageBuffer(file.buffer, detectedMime);

  const record = await UploadedImage.create({
    ownerId,
    originalName: file.originalname || `crop-photo.${detectedMime.split('/')[1]}`,
    mimeType: detectedMime,
    sizeBytes: file.size,
    storageProvider: saved.storageProvider,
    storageKey: saved.storageKey,
    externalUrl: saved.externalUrl || '',
    scopeType: 'unassigned'
  });

  return record.toSafeDTO();
}

export async function getAuthorizedCropImage(imageId, actor) {
  if (!mongoose.isValidObjectId(imageId)) {
    throw new AppError(404, 'IMAGE_NOT_FOUND', 'Image not found.');
  }

  const image = await UploadedImage.findById(imageId);
  if (!image) {
    throw new AppError(404, 'IMAGE_NOT_FOUND', 'Image not found.');
  }

  const isOwner = String(image.ownerId) === String(actor.id);
  let isAllowed = isOwner;

  if (!isAllowed && image.scopeType === 'question' && image.scopeId) {
    if (actor.role === 'admin') {
      isAllowed = true;
    } else if (actor.role === 'mentor') {
      const q = await FarmerQuestion.findById(image.scopeId).select('assignedMentorId');
      if (q && String(q.assignedMentorId) === String(actor.id)) {
        isAllowed = true;
      } else {
        // Check if mentor has a confirmed/active consultation with sharedPhotos consent
        const Consultation = mongoose.models.Consultation;
        if (Consultation) {
          const cons = await Consultation.findOne({
            questionId: image.scopeId,
            mentorId: actor.id,
            bookingStatus: { $in: ['confirmed', 'completed'] },
            'sharedContextConsent.includePhotos': true
          }).lean();
          if (cons) isAllowed = true;
        }
      }
    }
  }

  if (!isAllowed && image.scopeType === 'crop_lot' && image.scopeId) {
    // Published crop lots are viewable by signed-in buyers/farmers/admins
    const CropLot = mongoose.models.CropLot;
    if (CropLot) {
      const lot = await CropLot.findById(image.scopeId).select('status').lean();
      if (lot) isAllowed = true;
    }
  }

  if (!isAllowed) {
    throw new AppError(403, 'FORBIDDEN_IMAGE_ACCESS', 'You do not have access to this image.');
  }

  const buffer = await readCropImageBuffer(image);
  return {
    mimeType: image.mimeType,
    buffer
  };
}

export async function attachImagesToScope(ownerId, imageIds, scopeType, scopeId) {
  if (!Array.isArray(imageIds) || imageIds.length === 0) return [];

  const validIds = [];
  for (const id of imageIds) {
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError(400, 'INVALID_IMAGE_REF', 'One or more uploaded image references are invalid.');
    }
    validIds.push(id);
  }

  const images = await UploadedImage.find({ _id: { $in: validIds } });
  if (images.length !== validIds.length) {
    throw new AppError(404, 'IMAGE_NOT_FOUND', 'One or more uploaded images were not found.');
  }

  for (const img of images) {
    if (String(img.ownerId) !== String(ownerId)) {
      throw new AppError(403, 'FORBIDDEN_IMAGE_ACCESS', 'You can only attach images you uploaded.');
    }
  }

  await UploadedImage.updateMany(
    { _id: { $in: validIds } },
    { $set: { scopeType, scopeId } }
  );

  return validIds;
}
