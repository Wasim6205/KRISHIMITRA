import mongoose from 'mongoose';

export const MANDI_SOURCE_TYPES = Object.freeze(['official', 'buyer_offer', 'estimate', 'sample']);

const mandiPriceRecordSchema = new mongoose.Schema(
  {
    state: { type: String, required: true, trim: true },
    district: { type: String, required: true, trim: true },
    market: { type: String, required: true, trim: true },
    crop: { type: String, required: true, trim: true },
    variety: { type: String, required: true, trim: true },
    grade: { type: String, trim: true, default: '' },
    gradeVerified: { type: Boolean, default: false },
    minPrice: { type: Number, min: 0, default: null },
    maxPrice: { type: Number, min: 0, default: null },
    modalPrice: { type: Number, required: true, min: 0 },
    unit: { type: String, required: true, default: '₹/Quintal', trim: true },
    recordDate: { type: Date, required: true },
    sourceType: {
      type: String,
      enum: MANDI_SOURCE_TYPES,
      required: true,
      default: 'sample'
    },
    sourceRef: { type: String, required: true, trim: true },
    sourceRecordId: { type: String, trim: true, default: '' }
  },
  { timestamps: true }
);

mandiPriceRecordSchema.pre('validate', function validatePriceBounds(next) {
  if (
    this.minPrice != null &&
    this.maxPrice != null &&
    this.modalPrice != null &&
    !(this.minPrice <= this.modalPrice && this.modalPrice <= this.maxPrice)
  ) {
    return next(new Error('Price invariant violated: minPrice <= modalPrice <= maxPrice required.'));
  }
  return next();
});

mandiPriceRecordSchema.index({ state: 1, district: 1, crop: 1, recordDate: -1 });
mandiPriceRecordSchema.index({ sourceType: 1, crop: 1 });

mandiPriceRecordSchema.methods.toSafeDTO = function toSafeDTO() {
  return {
    id: String(this._id),
    state: this.state,
    district: this.district,
    market: this.market,
    crop: this.crop,
    variety: this.variety,
    grade: this.gradeVerified ? this.grade : '',
    gradeVerified: this.gradeVerified,
    minPrice: this.minPrice,
    maxPrice: this.maxPrice,
    modalPrice: this.modalPrice,
    unit: this.unit,
    recordDate: this.recordDate,
    sourceType: this.sourceType,
    sourceRef: this.sourceRef,
    isSample: this.sourceType === 'sample'
  };
};

const MandiPriceRecord = mongoose.model('MandiPriceRecord', mandiPriceRecordSchema);
export default MandiPriceRecord;
