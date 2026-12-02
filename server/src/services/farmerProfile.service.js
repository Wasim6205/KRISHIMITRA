import FarmerProfile from '../models/FarmerProfile.js';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';

export async function getFarmerProfile(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', 'Farmer account not found.');
  }

  const profile = await FarmerProfile.findOne({ userId });
  return {
    profile: profile ? profile.toSafeDTO() : null,
    isComplete: Boolean(profile && profile.state && profile.district && profile.crops?.length > 0),
    preferredLanguage: profile?.preferredLanguage || user.preferredLanguage || 'en'
  };
}

export async function upsertFarmerProfile(userId, payload) {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', 'Farmer account not found.');
  }

  const nextLanguage = payload.preferredLanguage || user.preferredLanguage || 'en';

  const profile = await FarmerProfile.findOneAndUpdate(
    { userId },
    {
      $set: {
        userId,
        state: payload.state,
        district: payload.district,
        villageOrBlock: payload.villageOrBlock || '',
        preferredLanguage: nextLanguage,
        crops: payload.crops,
        farmSizeAcres: payload.farmSizeAcres ?? null,
        irrigationType: payload.irrigationType || ''
      }
    },
    { upsert: true, new: true, runValidators: true }
  );

  if (payload.preferredLanguage && user.preferredLanguage !== payload.preferredLanguage) {
    user.preferredLanguage = payload.preferredLanguage;
    await user.save();
  }

  return {
    profile: profile.toSafeDTO(),
    isComplete: true,
    preferredLanguage: profile.preferredLanguage
  };
}
