import mongoose from 'mongoose';

export const CROP_UNITS = Object.freeze(['Quintal', 'Kg', 'Ton', 'Crate']);
export const LOT_STATUSES = Object.freeze(['open', 'deal_confirmed', 'closed']);

const cropLotSchema = new mongoose.Schema(
  {
    farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    farmerName: { type: String, required: true, trim: true },
    crop: { type: String, required: true, trim: true, maxlength: 60 },
    variety: { type: String, trim: true, maxlength: 80, default: '' },
    quantity: { type: Number, required: true, min: 0.1 },
    unit: { type: String, enum: CROP_UNITS, required: true, default: 'Quintal' },
    state: { type: String, required: true, trim: true, maxlength: 60 },
    district: { type: String, required: true, trim: true, maxlength: 60 },
    qualityDescription: { type: String, trim: true, maxlength: 600, default: '' },
    imageIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'UploadedImage' }],
    closingAt: { type: Date, required: true },
    status: { type: String, enum: LOT_STATUSES, default: 'open', required: true },
    acceptedBidId: { type: mongoose.Schema.Types.ObjectId, ref: 'Bid', default: null },
    acceptedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

cropLotSchema.index({ status: 1, closingAt: 1 });
cropLotSchema.index({ farmerId: 1, createdAt: -1 });

cropLotSchema.methods.toSafeDTO = function toSafeDTO() {
  return {
    id: String(this._id),
    farmerId: String(this.farmerId),
    farmerName: this.farmerName,
    crop: this.crop,
    variety: this.variety || '',
    quantity: this.quantity,
    unit: this.unit,
    state: this.state,
    district: this.district,
    qualityDescription: this.qualityDescription || '',
    imageIds: (this.imageIds || []).map((id) => String(id)),
    imageUrls: (this.imageIds || []).map((id) => `/api/v1/uploads/crop-images/${id}`),
    closingAt: this.closingAt,
    status: this.status,
    acceptedBidId: this.acceptedBidId ? String(this.acceptedBidId) : null,
    acceptedAt: this.acceptedAt,
    createdAt: this.createdAt
  };
};

const CropLot = mongoose.model('CropLot', cropLotSchema);
export default CropLot;
