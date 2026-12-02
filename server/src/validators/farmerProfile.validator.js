import { z } from 'zod';
import { IRRIGATION_TYPES } from '../models/FarmerProfile.js';

export const updateFarmerProfileSchema = z
  .object({
    state: z
      .string({ required_error: 'State is required' })
      .trim()
      .min(2, 'Select or enter a valid state')
      .max(60, 'State cannot exceed 60 characters'),
    district: z
      .string({ required_error: 'District is required' })
      .trim()
      .min(2, 'Select or enter a valid district')
      .max(60, 'District cannot exceed 60 characters'),
    villageOrBlock: z
      .string()
      .trim()
      .max(100, 'Village/block cannot exceed 100 characters')
      .optional()
      .default(''),
    preferredLanguage: z.enum(['en', 'hi']).optional(),
    crops: z
      .array(z.string().trim().min(2, 'Crop name too short').max(40, 'Crop name too long'))
      .min(1, 'Select at least 1 crop you grow')
      .max(15, 'You can add up to 15 crops')
      .transform((items) => {
        const seen = new Set();
        const unique = [];
        for (const item of items) {
          const normalized = item.trim();
          const key = normalized.toLowerCase();
          if (normalized && !seen.has(key)) {
            seen.add(key);
            unique.push(normalized);
          }
        }
        return unique;
      })
      .refine((items) => items.length >= 1, {
        message: 'Select at least 1 valid crop'
      }),
    farmSizeAcres: z
      .union([
        z.number().min(0.1, 'Minimum 0.1 acres').max(10000, 'Maximum 10,000 acres'),
        z.null()
      ])
      .optional()
      .default(null),
    irrigationType: z.enum(IRRIGATION_TYPES).optional().default('')
  })
  .strict();
