import mongoose from 'mongoose';

export const QUESTION_STATUSES = Object.freeze([
  'Pending',
  'Under Review',
  'More Information Required',
  'Answered'
]);

const responseSubSchema = new mongoose.Schema(
  {
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    authorName: { type: String, required: true, trim: true },
    authorRole: { type: String, enum: ['farmer', 'mentor'], required: true },
    text: { type: String, required: true, trim: true, maxlength: 2500 },
    kind: {
      type: String,
      enum: ['mentor_reply', 'farmer_followup', 'video_summary'],
      default: 'mentor_reply'
    },
    consultationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Consultation', default: null }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const farmerQuestionSchema = new mongoose.Schema(
  {
    farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    farmerName: { type: String, required: true, trim: true },
    assignedMentorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    assignedMentorName: { type: String, default: '' },
    crop: { type: String, required: true, trim: true, maxlength: 60 },
    district: { type: String, trim: true, maxlength: 80, default: '' },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    imageIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'UploadedImage' }],
    status: {
      type: String,
      enum: QUESTION_STATUSES,
      default: 'Pending',
      required: true
    },
    responses: [responseSubSchema]
  },
  { timestamps: true }
);

farmerQuestionSchema.index({ farmerId: 1, createdAt: -1 });
farmerQuestionSchema.index({ assignedMentorId: 1, status: 1, createdAt: -1 });

farmerQuestionSchema.methods.toSafeDTO = function toSafeDTO() {
  return {
    id: String(this._id),
    farmerId: String(this.farmerId),
    farmerName: this.farmerName,
    assignedMentorId: this.assignedMentorId ? String(this.assignedMentorId) : null,
    assignedMentorName: this.assignedMentorName || '',
    crop: this.crop,
    district: this.district || '',
    title: this.title,
    description: this.description,
    imageUrls: (this.imageIds || []).map((id) => `/api/v1/uploads/crop-images/${id}`),
    imageIds: (this.imageIds || []).map((id) => String(id)),
    status: this.status,
    responses: (this.responses || []).map((r) => ({
      id: String(r._id),
      authorId: String(r.authorId),
      authorName: r.authorName,
      authorRole: r.authorRole,
      text: r.text,
      kind: r.kind,
      consultationId: r.consultationId ? String(r.consultationId) : null,
      createdAt: r.createdAt
    })),
    createdAt: this.createdAt,
    updatedAt: this.updatedAt
  };
};

const FarmerQuestion = mongoose.model('FarmerQuestion', farmerQuestionSchema);
export default FarmerQuestion;
