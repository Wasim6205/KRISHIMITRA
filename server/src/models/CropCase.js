import mongoose from 'mongoose';

const cropCaseSchema = new mongoose.Schema(
  {
    farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    crop: { type: String, required: true, trim: true, maxlength: 60 },
    location: {
      state: { type: String, trim: true, default: '' },
      district: { type: String, trim: true, default: '' }
    },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    imageIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'UploadedImage' }],
    status: {
      type: String,
      enum: ['open', 'assessed', 'needs_info', 'escalated'],
      default: 'open'
    }
  },
  { timestamps: true }
);

cropCaseSchema.index({ farmerId: 1, createdAt: -1 });

cropCaseSchema.methods.toSafeDTO = function toSafeDTO() {
  return {
    id: String(this._id),
    farmerId: String(this.farmerId),
    crop: this.crop,
    location: this.location,
    description: this.description,
    imageIds: (this.imageIds || []).map((id) => String(id)),
    imageUrls: (this.imageIds || []).map((id) => `/api/v1/uploads/crop-images/${id}`),
    status: this.status,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt
  };
};

const CropCase = mongoose.model('CropCase', cropCaseSchema);
export default CropCase;
