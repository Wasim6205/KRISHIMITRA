import { z } from 'zod';

export const reserveConsultationSchema = z
  .object({
    mentorId: z.string().trim().min(1, 'Select an Agriculture Expert'),
    slotId: z.string().trim().min(1, 'Select an available time slot'),
    sharedContextConsent: z
      .object({
        includeQuestion: z
          .boolean()
          .refine((v) => v === true, {
            message: 'Consent to share the question summary is required to book.'
          }),
        includePhotos: z.boolean().optional().default(false),
        includePriorResponses: z.boolean().optional().default(false)
      })
      .strict()
  })
  .strict();

export const confirmConsultationPaymentSchema = z
  .object({
    idempotencyKey: z.string().trim().min(6, 'idempotencyKey is required'),
    simulateOutcome: z.enum(['success', 'failure']).optional().default('success'),
    razorpayOrderId: z.string().trim().optional(),
    razorpayPaymentId: z.string().trim().optional(),
    razorpaySignature: z.string().trim().optional()
  })
  .strict();

export const submitConsultationSummarySchema = z
  .object({
    summaryText: z
      .string()
      .trim()
      .min(10, 'Provide clear post-call advice (at least 10 characters)')
      .max(2500)
  })
  .strict();
