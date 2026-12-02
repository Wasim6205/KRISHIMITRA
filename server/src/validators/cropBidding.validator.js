import { z } from 'zod';
import { CROP_UNITS } from '../models/CropLot.js';

export const createCropLotSchema = z
  .object({
    crop: z.string().trim().min(2, 'Enter crop name').max(60),
    variety: z.string().trim().max(80).optional().default(''),
    quantity: z.number().positive('Quantity must be greater than zero').max(100000),
    unit: z.enum(CROP_UNITS).default('Quintal'),
    state: z.string().trim().min(2, 'State is required').max(60),
    district: z.string().trim().min(2, 'District is required').max(60),
    qualityDescription: z.string().trim().max(600).optional().default(''),
    imageIds: z.array(z.string().trim().min(1)).max(4).optional().default([]),
    closingAt: z.coerce
      .date()
      .refine((d) => d.getTime() > Date.now(), {
        message: 'Closing time must be in the future'
      })
  })
  .strict();

export const createBidSchema = z
  .object({
    pricePerUnit: z.number().positive('Bid rate must be greater than zero').max(1000000),
    terms: z.string().trim().max(400).optional().default('')
  })
  .strict();

export const acceptBidSchema = z
  .object({
    bidId: z.string().trim().min(1, 'bidId is required')
  })
  .strict();
