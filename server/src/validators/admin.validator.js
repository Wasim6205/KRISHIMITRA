import { z } from 'zod';
import { MANDI_SOURCE_TYPES } from '../models/MandiPriceRecord.js';
import { ACCOUNT_STATUSES, USER_ROLES } from '../models/User.js';

export const adminUpdateUserSchema = z
  .object({
    accountStatus: z.enum(ACCOUNT_STATUSES).optional(),
    role: z.enum(USER_ROLES).optional()
  })
  .strict()
  .refine((data) => Boolean(data.accountStatus || data.role), {
    message: 'Provide accountStatus or role to update.'
  });

export const adminAssignQuestionSchema = z
  .object({
    mentorId: z.string().trim().min(1, 'mentorId is required')
  })
  .strict();

export const adminCreateArticleSchema = z
  .object({
    title: z.string().trim().min(5).max(160),
    hiTitle: z.string().trim().optional().default(''),
    summary: z.string().trim().min(10).max(400),
    hiSummary: z.string().trim().optional().default(''),
    body: z.string().trim().min(20),
    hiBody: z.string().trim().optional().default(''),
    crop: z.string().trim().min(2).max(60),
    category: z.enum([
      'Crop Care',
      'Pest Prevention',
      'Soil Fertility',
      'Water Management',
      'Hybrid Crops',
      'Sustainability',
      'Seasonal Practices'
    ]),
    region: z.string().trim().optional().default('All India'),
    language: z.enum(['en', 'hi', 'bilingual']).optional().default('bilingual'),
    sources: z
      .array(z.object({ label: z.string().trim().min(2), url: z.string().trim().optional().default('') }))
      .min(1, 'At least one credible source is required'),
    reviewStatus: z.enum(['draft', 'reviewed', 'published']).optional().default('published')
  })
  .strict();

export const adminCreateMandiSchema = z
  .object({
    state: z.string().trim().min(2),
    district: z.string().trim().min(2),
    market: z.string().trim().min(2),
    crop: z.string().trim().min(2),
    variety: z.string().trim().min(1),
    grade: z.string().trim().optional().default(''),
    gradeVerified: z.boolean().optional().default(false),
    minPrice: z.number().nonnegative().nullable().optional().default(null),
    maxPrice: z.number().nonnegative().nullable().optional().default(null),
    modalPrice: z.number().nonnegative(),
    unit: z.string().trim().min(1).default('₹/Quintal'),
    recordDate: z.coerce.date(),
    sourceType: z.enum(MANDI_SOURCE_TYPES),
    sourceRef: z.string().trim().min(2)
  })
  .strict();
