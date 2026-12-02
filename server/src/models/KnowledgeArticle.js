import mongoose from 'mongoose';

const knowledgeArticleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    hiTitle: { type: String, trim: true, default: '' },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    summary: { type: String, required: true, trim: true, maxlength: 400 },
    hiSummary: { type: String, trim: true, default: '' },
    body: { type: String, required: true },
    hiBody: { type: String, default: '' },
    crop: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: [
        'Crop Care',
        'Pest Prevention',
        'Soil Fertility',
        'Water Management',
        'Hybrid Crops',
        'Sustainability',
        'Seasonal Practices'
      ]
    },
    region: { type: String, default: 'All India', trim: true },
    language: { type: String, enum: ['en', 'hi', 'bilingual'], default: 'bilingual' },
    sources: [
      {
        label: { type: String, required: true },
        url: { type: String, default: '' }
      }
    ],
    reviewStatus: {
      type: String,
      enum: ['draft', 'reviewed', 'published', 'archived'],
      default: 'published'
    },
    reviewer: { type: String, default: 'KrishiMitra Editorial Review' },
    publishedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

knowledgeArticleSchema.index({ reviewStatus: 1, category: 1, crop: 1 });
knowledgeArticleSchema.index(
  { title: 'text', summary: 'text', crop: 'text', category: 'text' },
  { default_language: 'english', language_override: 'searchLanguage' }
);

knowledgeArticleSchema.methods.toSafeDTO = function toSafeDTO() {
  return {
    id: String(this._id),
    title: this.title,
    hiTitle: this.hiTitle,
    slug: this.slug,
    summary: this.summary,
    hiSummary: this.hiSummary,
    body: this.body,
    hiBody: this.hiBody,
    crop: this.crop,
    category: this.category,
    region: this.region,
    language: this.language,
    sources: this.sources,
    reviewStatus: this.reviewStatus,
    reviewer: this.reviewer,
    publishedAt: this.publishedAt
  };
};

const KnowledgeArticle = mongoose.model('KnowledgeArticle', knowledgeArticleSchema);
export default KnowledgeArticle;
