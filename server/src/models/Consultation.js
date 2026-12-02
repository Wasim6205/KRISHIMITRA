import mongoose from 'mongoose';

const consultationSchema = new mongoose.Schema(
  {
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'FarmerQuestion', required: true },
    farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    farmerName: { type: String, required: true },
    mentorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    mentorName: { type: String, required: true },
    slotId: { type: String, required: true },
    slotStart: { type: Date, required: true },
    slotEnd: { type: Date, required: true },
    feeAmount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    sharedContextConsent: {
      includeQuestion: { type: Boolean, required: true },
      includePhotos: { type: Boolean, default: false },
      includePriorResponses: { type: Boolean, default: false },
      consentedAt: { type: Date, default: Date.now }
    },
    paymentRef: { type: String, default: '' },
    paymentIdempotencyKey: { type: String, default: null },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refund_pending'],
      default: 'pending'
    },
    bookingStatus: {
      type: String,
      enum: ['reserved', 'confirmed', 'cancelled', 'expired', 'completed'],
      default: 'reserved'
    },
    reservationExpiresAt: { type: Date, required: true },
    summaryText: { type: String, default: '' },
    summarySubmittedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

consultationSchema.index({ farmerId: 1, createdAt: -1 });
consultationSchema.index({ mentorId: 1, bookingStatus: 1, slotStart: 1 });
consultationSchema.index(
  { paymentIdempotencyKey: 1 },
  { unique: true, partialFilterExpression: { paymentIdempotencyKey: { $type: 'string' } } }
);

consultationSchema.methods.toSafeDTO = function toSafeDTO() {
  return {
    id: String(this._id),
    questionId: String(this.questionId),
    farmerId: String(this.farmerId),
    farmerName: this.farmerName,
    mentorId: String(this.mentorId),
    mentorName: this.mentorName,
    slotId: this.slotId,
    slotStart: this.slotStart,
    slotEnd: this.slotEnd,
    feeAmount: this.feeAmount,
    currency: this.currency,
    sharedContextConsent: this.sharedContextConsent,
    paymentStatus: this.paymentStatus,
    bookingStatus: this.bookingStatus,
    reservationExpiresAt: this.reservationExpiresAt,
    summaryText: this.summaryText,
    summarySubmittedAt: this.summarySubmittedAt,
    createdAt: this.createdAt
  };
};

const Consultation = mongoose.model('Consultation', consultationSchema);
export default Consultation;
