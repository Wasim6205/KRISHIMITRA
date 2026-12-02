import mongoose from 'mongoose';

const aiAssessmentSchema = new mongoose.Schema(
  {
    caseId: { type: mongoose.Schema.Types.ObjectId, ref: 'CropCase', required: true },
    provider: { type: String, required: true },
    modelVersion: { type: String, required: true },
    symptoms: [{ type: String }],
    possibleCauses: [{ type: String }],
    immediateActions: [{ type: String }],
    prevention: [{ type: String }],
    relevantOptions: [{ type: String }],
    precautions: [{ type: String }],
    sources: [{ label: String, url: String }],
    safetyStatus: {
      type: String,
      enum: ['preliminary', 'needs_more_info', 'escalate_to_mentor', 'provider_unavailable'],
      required: true
    },
    uncertaintyNote: { type: String, required: true }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

aiAssessmentSchema.index({ caseId: 1, createdAt: -1 });

aiAssessmentSchema.methods.toSafeDTO = function toSafeDTO() {
  return {
    id: String(this._id),
    caseId: String(this.caseId),
    provider: this.provider,
    modelVersion: this.modelVersion,
    symptoms: this.symptoms,
    possibleCauses: this.possibleCauses,
    immediateActions: this.immediateActions,
    prevention: this.prevention,
    relevantOptions: this.relevantOptions,
    precautions: this.precautions,
    sources: this.sources,
    safetyStatus: this.safetyStatus,
    uncertaintyNote: this.uncertaintyNote,
    createdAt: this.createdAt
  };
};

const AiAssessment = mongoose.model('AiAssessment', aiAssessmentSchema);
export default AiAssessment;
