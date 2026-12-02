import mongoose from 'mongoose';

const slotSubSchema = new mongoose.Schema(
  {
    slotId: { type: String, required: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    isBooked: { type: Boolean, default: false }
  },
  { _id: false }
);

const mentorProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    mentorName: { type: String, required: true, trim: true },
    verifiedForConsultation: { type: Boolean, default: false },
    qualifications: { type: String, required: true, trim: true },
    expertiseCrops: [{ type: String, trim: true }],
    languages: [{ type: String, enum: ['en', 'hi'] }],
    feeAmount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'INR' },
    cancellationPolicy: {
      type: String,
      default: 'Free cancellation up to 2 hours before slot start. Auto-release if payment fails.'
    },
    availableSlots: [slotSubSchema]
  },
  { timestamps: true }
);

mentorProfileSchema.index({ verifiedForConsultation: 1 });

mentorProfileSchema.methods.toSafeDTO = function toSafeDTO() {
  return {
    id: String(this._id),
    userId: String(this.userId),
    mentorName: this.mentorName,
    verifiedForConsultation: this.verifiedForConsultation,
    qualifications: this.qualifications,
    expertiseCrops: this.expertiseCrops,
    languages: this.languages,
    feeAmount: this.feeAmount,
    currency: this.currency,
    cancellationPolicy: this.cancellationPolicy,
    availableSlots: (this.availableSlots || []).filter((s) => !s.isBooked)
  };
};

const MentorProfile = mongoose.model('MentorProfile', mentorProfileSchema);
export default MentorProfile;
