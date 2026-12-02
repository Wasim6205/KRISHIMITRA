import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    manufacturer: { type: String, required: true, trim: true },
    activeIngredient: { type: String, required: true, trim: true },
    formulation: { type: String, required: true, trim: true },
    approvedCrops: [{ type: String, required: true, trim: true }],
    approvedTargets: [{ type: String, required: true, trim: true }],
    verifiedUsage: { type: String, required: true, trim: true },
    precautions: { type: String, required: true, trim: true },
    toxicityLabel: {
      type: String,
      enum: ['Green (Slightly Toxic)', 'Blue (Moderately Toxic)', 'Yellow (Highly Toxic)'],
      default: 'Blue (Moderately Toxic)'
    },
    verificationEvidence: { type: String, required: true, trim: true },
    sellerName: { type: String, required: true, trim: true },
    sellerLocation: { type: String, required: true, trim: true },
    purchaseLink: { type: String, required: true, trim: true },
    published: { type: Boolean, default: true }
  },
  { timestamps: true }
);

productSchema.index({ approvedCrops: 1, published: 1 });
productSchema.index({ approvedTargets: 1, published: 1 });

productSchema.methods.toSafeDTO = function toSafeDTO() {
  return {
    id: String(this._id),
    name: this.name,
    manufacturer: this.manufacturer,
    activeIngredient: this.activeIngredient,
    formulation: this.formulation,
    approvedCrops: this.approvedCrops,
    approvedTargets: this.approvedTargets,
    verifiedUsage: this.verifiedUsage,
    precautions: this.precautions,
    toxicityLabel: this.toxicityLabel,
    verificationEvidence: this.verificationEvidence,
    sellerName: this.sellerName,
    sellerLocation: this.sellerLocation,
    purchaseLink: this.purchaseLink,
    published: this.published
  };
};

const Product = mongoose.model('Product', productSchema);
export default Product;
