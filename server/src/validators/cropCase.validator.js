import { z } from 'zod';

export const createCropCaseSchema = z
  .object({
    crop: z.string().trim().min(2, 'Select or enter crop').max(60),
    state: z.string().trim().max(60).optional().default(''),
    district: z.string().trim().max(60).optional().default(''),
    description: z
      .string()
      .trim()
      .min(8, 'Describe the crop issue in at least 8 characters')
      .max(2000),
    imageIds: z.array(z.string().trim().min(1)).max(4).optional().default([])
  })
  .strict();

export const createCaseMessageSchema = z
  .object({
    text: z.string().trim().min(2, 'Enter a follow-up message').max(2500)
  })
  .strict();
