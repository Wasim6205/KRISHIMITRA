import mongoose from 'mongoose';

const bidSchema = new mongoose.Schema(
  {
    lotId: { type: mongoose.Schema.Types.ObjectId, ref: 'CropLot', required: true },
    buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    buyerName: { type: String, required: true, trim: true },
    pricePerUnit: { type: Number, required: true, min: 0.01 },
    totalAmount: { type: Number, required: true, min: 0.01 },
    terms: { type: String, trim: true, maxlength: 400, default: '' },
    status: {
      type: String,
      enum: ['active', 'accepted', 'not_selected'],
      default: 'active'
    }
  },
  { timestamps: true }
);

bidSchema.index({ lotId: 1, status: 1, createdAt: -1 });
bidSchema.index({ buyerId: 1, createdAt: -1 });

bidSchema.methods.toSafeDTO = function toSafeDTO() {
  return {
    id: String(this._id),
    lotId: String(this.lotId),
    buyerId: String(this.buyerId),
    buyerName: this.buyerName,
    pricePerUnit: this.pricePerUnit,
    totalAmount: this.totalAmount,
    terms: this.terms || '',
    status: this.status,
    createdAt: this.createdAt
  };
};

const Bid = mongoose.model('Bid', bidSchema);
export default Bid;
