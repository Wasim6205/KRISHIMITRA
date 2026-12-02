import mongoose from 'mongoose';

export const USER_ROLES = Object.freeze(['farmer', 'mentor', 'admin', 'buyer']);
export const ACCOUNT_STATUSES = Object.freeze(['active', 'suspended', 'pending']);
export const SUPPORTED_LANGUAGES = Object.freeze(['en', 'hi']);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters']
    },
    identifier: {
      type: String,
      required: [true, 'Phone number or email is required'],
      unique: true,
      trim: true,
      lowercase: true
    },
    identifierType: {
      type: String,
      enum: ['phone', 'email'],
      required: true
    },
    passwordHash: {
      type: String,
      required: true,
      select: false
    },
    role: {
      type: String,
      enum: USER_ROLES,
      default: 'farmer',
      required: true
    },
    accountStatus: {
      type: String,
      enum: ACCOUNT_STATUSES,
      default: 'active',
      required: true
    },
    preferredLanguage: {
      type: String,
      enum: SUPPORTED_LANGUAGES,
      default: 'en'
    }
  },
  {
    timestamps: true
  }
);

userSchema.index({ role: 1, accountStatus: 1 });

userSchema.methods.toSafeDTO = function toSafeDTO() {
  return {
    id: String(this._id),
    name: this.name,
    identifier: this.identifier,
    identifierType: this.identifierType,
    role: this.role,
    accountStatus: this.accountStatus,
    preferredLanguage: this.preferredLanguage,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt
  };
};

const User = mongoose.model('User', userSchema);
export default User;
