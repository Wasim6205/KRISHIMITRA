import { z } from 'zod';
import { normalizeIdentifier } from '../utils/identifier.js';

const identifierField = z
  .string({ required_error: 'Phone number or email is required' })
  .trim()
  .min(3, 'Enter a valid 10-digit mobile number or email')
  .refine((val) => normalizeIdentifier(val) !== null, {
    message: 'Enter a valid 10-digit Indian mobile number or email address'
  });

export const registerSchema = z
  .object({
    name: z
      .string({ required_error: 'Full name is required' })
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(80, 'Name cannot exceed 80 characters'),
    identifier: identifierField,
    password: z
      .string({ required_error: 'Password is required' })
      .min(8, 'Password must be at least 8 characters')
      .max(128, 'Password cannot exceed 128 characters')
      .refine((val) => /[A-Za-z]/.test(val) && /\d/.test(val), {
        message: 'Password must include at least one letter and one number'
      }),
    preferredLanguage: z.enum(['en', 'hi']).optional().default('en'),
    role: z.string().optional()
  })
  .strict();

export const loginSchema = z
  .object({
    identifier: identifierField,
    password: z
      .string({ required_error: 'Password is required' })
      .min(1, 'Password is required')
      .max(128, 'Password cannot exceed 128 characters')
  })
  .strict();
