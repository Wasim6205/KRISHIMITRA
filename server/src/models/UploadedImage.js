import mongoose from 'mongoose';

const uploadedImageSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    originalName: { type: String, required: true, trim: true },
    mimeType: {
      type: String,
      enum: ['image/jpeg', 'image/png', 'image/webp'],
      required: true
    },
    sizeBytes: { type: Number, required: true, max: 5 * 1024 * 1024 },
    storageProvider: { type: String, enum: ['local', 'cloudinary'], default: 'local' },
    storageKey: { type: String, required: true },
    externalUrl: { type: String, default: '' },
    scopeType: {
      type: String,
      enum: ['unassigned', 'question', 'crop_case', 'crop_lot'],
      default: 'unassigned'
    },
    scopeId: { type: mongoose.Schema.Types.ObjectId, default: null }
  },
  { timestamps: true }
);

uploadedImageSchema.index({ ownerId: 1, createdAt: -1 });
uploadedImageSchema.index({ scopeType: 1, scopeId: 1 });

uploadedImageSchema.methods.toSafeDTO = function toSafeDTO() {
  return {
    id: String(this._id),
    mimeType: this.mimeType,
    sizeBytes: this.sizeBytes,
    originalName: this.originalName,
    storageProvider: this.storageProvider,
    url: `/api/v1/uploads/crop-images/${this._id}`,
    createdAt: this.createdAt
  };
};

const UploadedImage = mongoose.model('UploadedImage', uploadedImageSchema);
export default UploadedImage;
