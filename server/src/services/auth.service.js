import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { normalizeIdentifier } from '../utils/identifier.js';
import { signAccessToken } from './token.service.js';

const BCRYPT_ROUNDS = 10;

export async function registerFarmer({ name, identifier, password, preferredLanguage, role }) {
  const publicRoles = ['farmer', 'buyer'];
  if (role !== undefined && !publicRoles.includes(role)) {
    throw new AppError(
      403,
      'ROLE_ASSIGNMENT_FORBIDDEN',
      'Privileged roles cannot be self-assigned during public registration.'
    );
  }

  const assignedRole = role === 'buyer' ? 'buyer' : 'farmer';

  const normalized = normalizeIdentifier(identifier);
  if (!normalized) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Invalid phone number or email.', {
      identifier: 'Enter a valid 10-digit Indian mobile number or email address'
    });
  }

  const existing = await User.findOne({ identifier: normalized.identifier }).lean();
  if (existing) {
    throw new AppError(
      409,
      'IDENTIFIER_EXISTS',
      'An account with this phone number or email already exists.',
      { identifier: 'This phone number or email is already registered' }
    );
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  const user = await User.create({
    name: name.trim(),
    identifier: normalized.identifier,
    identifierType: normalized.identifierType,
    passwordHash,
    role: assignedRole,
    accountStatus: 'active',
    preferredLanguage: preferredLanguage || 'en'
  });

  const token = signAccessToken(user);
  return {
    token,
    user: user.toSafeDTO()
  };
}

export async function loginUser({ identifier, password }) {
  const normalized = normalizeIdentifier(identifier);
  if (!normalized) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid phone/email or password.');
  }

  const user = await User.findOne({ identifier: normalized.identifier }).select('+passwordHash');
  if (!user) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid phone/email or password.');
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid phone/email or password.');
  }

  if (user.accountStatus === 'suspended') {
    throw new AppError(
      403,
      'ACCOUNT_SUSPENDED',
      'Your account has been suspended. Please contact support.'
    );
  }

  if (user.accountStatus === 'pending') {
    throw new AppError(
      403,
      'ACCOUNT_PENDING',
      'Your account is pending verification before sign-in.'
    );
  }

  const token = signAccessToken(user);
  return {
    token,
    user: user.toSafeDTO()
  };
}

export async function getUserProfileById(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', 'User account not found.');
  }
  return user.toSafeDTO();
}
