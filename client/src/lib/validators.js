import { z } from 'zod';

export function detectIdentifierType(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  if (trimmed.includes('@')) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    return emailRegex.test(trimmed.toLowerCase()) ? 'email' : 'typing-email';
  }

  const digits = trimmed.replace(/[\s\-()]/g, '');
  const stripped = digits
    .replace(/^\+91/, '')
    .replace(/^91(?=\d{10}$)/, '')
    .replace(/^0(?=\d{10}$)/, '');

  if (/^[6-9]\d{9}$/.test(stripped)) {
    return 'phone';
  }

  if (/^\+?\d+$/.test(digits)) {
    return 'typing-phone';
  }

  return null;
}

export const registerFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Enter your full name (at least 2 characters)')
    .max(80, 'Name cannot exceed 80 characters'),
  identifier: z
    .string()
    .trim()
    .refine(
      (val) => {
        const type = detectIdentifierType(val);
        return type === 'phone' || type === 'email';
      },
      { message: 'Enter a valid 10-digit mobile number (e.g. 9876543210) or email' }
    ),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .refine((val) => /[A-Za-z]/.test(val) && /\d/.test(val), {
      message: 'Include at least 1 letter and 1 number'
    }),
  preferredLanguage: z.enum(['en', 'hi']).default('en')
});

export const loginFormSchema = z.object({
  identifier: z
    .string()
    .trim()
    .refine(
      (val) => {
        const type = detectIdentifierType(val);
        return type === 'phone' || type === 'email';
      },
      { message: 'Enter your registered 10-digit mobile number or email' }
    ),
  password: z.string().min(1, 'Enter your password')
});
