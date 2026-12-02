import mongoose from 'mongoose';

const caseMessageSchema = new mongoose.Schema(
  {
    caseId: { type: mongoose.Schema.Types.ObjectId, ref: 'CropCase', required: true },
    authorType: { type: String, enum: ['farmer', 'assistant'], required: true },
    text: { type: String, required: true, trim: true, maxlength: 2500 },
    assessmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'AiAssessment', default: null },
    sources: [{ label: String, url: String }]
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

caseMessageSchema.index({ caseId: 1, createdAt: 1 });

caseMessageSchema.methods.toSafeDTO = function toSafeDTO() {
  return {
    id: String(this._id),
    caseId: String(this.caseId),
    authorType: this.authorType,
    text: this.text,
    assessmentId: this.assessmentId ? String(this.assessmentId) : null,
    sources: this.sources || [],
    createdAt: this.createdAt
  };
};

const CaseMessage = mongoose.model('CaseMessage', caseMessageSchema);
export default CaseMessage;
