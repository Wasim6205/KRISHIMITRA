import { z } from 'zod';
import { QUESTION_STATUSES } from '../models/FarmerQuestion.js';

export const createQuestionSchema = z
  .object({
    crop: z.string().trim().min(2, 'Enter the crop name').max(60),
    district: z.string().trim().max(80).optional().default(''),
    title: z.string().trim().min(4, 'Enter a short question title').max(140),
    description: z
      .string()
      .trim()
      .min(10, 'Describe the crop issue in at least 10 characters')
      .max(2000),
    imageIds: z.array(z.string().trim().min(1)).max(4).optional().default([])
  })
  .strict();

export const createResponseSchema = z
  .object({
    text: z
      .string()
      .trim()
      .min(3, 'Response must be at least 3 characters')
      .max(2500)
  })
  .strict();

export const updateQuestionStatusSchema = z
  .object({
    status: z.enum(QUESTION_STATUSES)
  })
  .strict();
