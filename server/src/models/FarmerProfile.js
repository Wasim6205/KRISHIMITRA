import mongoose from 'mongoose';

export const IRRIGATION_TYPES = Object.freeze([
  'rainfed',
  'canal',
  'borewell',
  'drip',
  'sprinkler',
  'mixed',
  ''
]);

const farmerProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true,
      minlength: [2, 'State must be at least 2 characters'],
      maxlength: [60, 'State cannot exceed 60 characters']
    },
    district: {
      type: String,
      required: [true, 'District is required'],
      trim: true,
      minlength: [2, 'District must be at least 2 characters'],
      maxlength: [60, 'District cannot exceed 60 characters']
    },
    villageOrBlock: {
      type: String,
      trim: true,
      maxlength: [100, 'Village or block cannot exceed 100 characters'],
      default: ''
    },
    preferredLanguage: {
      type: String,
      enum: ['en', 'hi'],
      default: 'en'
    },
    crops: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 1 && arr.length <= 15,
        message: 'Select between 1 and 15 crops'
      }
    },
    farmSizeAcres: {
      type: Number,
      min: [0.1, 'Farm size must be at least 0.1 acres'],
      max: [10000, 'Farm size cannot exceed 10,000 acres'],
      default: null
    },
    irrigationType: {
      type: String,
      enum: IRRIGATION_TYPES,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

farmerProfileSchema.index({ state: 1, district: 1 });

farmerProfileSchema.methods.toSafeDTO = function toSafeDTO() {
  return {
    id: String(this._id),
    userId: String(this.userId),
    state: this.state,
    district: this.district,
    villageOrBlock: this.villageOrBlock || '',
    preferredLanguage: this.preferredLanguage,
    crops: this.crops,
    farmSizeAcres: this.farmSizeAcres ?? null,
    irrigationType: this.irrigationType || '',
    createdAt: this.createdAt,
    updatedAt: this.updatedAt
  };
};

const FarmerProfile = mongoose.model('FarmerProfile', farmerProfileSchema);
export default FarmerProfile;
