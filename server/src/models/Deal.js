import mongoose from 'mongoose';

const dealSchema = new mongoose.Schema(
  {
    lotId: { type: mongoose.Schema.Types.ObjectId, ref: 'CropLot', required: true, unique: true },
    farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    farmerName: { type: String, required: true },
    buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    buyerName: { type: String, required: true },
    acceptedBidId: { type: mongoose.Schema.Types.ObjectId, ref: 'Bid', required: true },
    crop: { type: String, required: true },
    variety: { type: String, default: '' },
    quantity: { type: Number, required: true },
    unit: { type: String, required: true },
    ratePerUnit: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    terms: { type: String, default: '' },
    confirmedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

dealSchema.index({ farmerId: 1, confirmedAt: -1 });
dealSchema.index({ buyerId: 1, confirmedAt: -1 });

dealSchema.methods.toSafeDTO = function toSafeDTO() {
  return {
    id: String(this._id),
    lotId: String(this.lotId),
    farmerId: String(this.farmerId),
    farmerName: this.farmerName,
    buyerId: String(this.buyerId),
    buyerName: this.buyerName,
    acceptedBidId: String(this.acceptedBidId),
    crop: this.crop,
    variety: this.variety,
    quantity: this.quantity,
    unit: this.unit,
    ratePerUnit: this.ratePerUnit,
    totalAmount: this.totalAmount,
    terms: this.terms,
    confirmedAt: this.confirmedAt
  };
};

const Deal = mongoose.model('Deal', dealSchema);
export default Deal;
