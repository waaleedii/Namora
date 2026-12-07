import { z } from 'zod';
import { MAX_PAYMENT_MINOR, MIN_PAYMENT_MINOR } from '@namora/config';

export const currencySchema = z.enum(['AUD', 'PKR']);
export const countrySchema = z.enum(['AU', 'PK']);
export const providerIdSchema = z.enum([
  'stripe_connect_au',
  'safepay_pk',
  'payfast_pk',
  'jazzcash_pk',
  'raast_pk',
]);

export const amountMinorSchema = z.number().int().min(MIN_PAYMENT_MINOR).max(MAX_PAYMENT_MINOR);

export const createPaymentLinkSchema = z.object({
  amountMinor: amountMinorSchema,
  currency: currencySchema,
  description: z.string().max(500).optional(),
  reference: z.string().max(120).optional(),
  customerName: z.string().max(200).optional(),
  customerPhone: z.string().max(40).optional(),
  customerEmail: z.string().email().optional(),
  singleUse: z.boolean().default(true),
  expiresInMinutes: z
    .number()
    .int()
    .min(5)
    .max(60 * 24 * 30)
    .default(60 * 24 * 7),
});

export const createCheckoutSchema = createPaymentLinkSchema;

export const createPaymentIntentSchema = z.object({
  amountMinor: amountMinorSchema,
  currency: currencySchema,
  description: z.string().max(500).optional(),
  paymentRequestId: z.string().uuid().optional(),
  customerEmail: z.string().email().optional(),
  metadata: z.record(z.string()).optional(),
});

export const createTerminalIntentSchema = z.object({
  amountMinor: amountMinorSchema,
  currency: currencySchema,
  description: z.string().max(500).optional(),
  locationId: z.string().min(1),
});

export const refundSchema = z.object({
  paymentId: z.string().uuid(),
  amountMinor: amountMinorSchema.optional(),
  reason: z.string().max(200).optional(),
  idempotencyKey: z.string().min(8).max(200),
});

export const addressSchema = z.object({
  line1: z.string().min(1),
  line2: z.string().optional(),
  city: z.string().min(1),
  state: z.string().optional(),
  postalCode: z.string().min(1),
  country: countrySchema,
});

export type CreatePaymentLinkInput = z.infer<typeof createPaymentLinkSchema>;
export type CreateCheckoutInput = z.infer<typeof createCheckoutSchema>;
export type CreatePaymentIntentInput = z.infer<typeof createPaymentIntentSchema>;
export type CreateTerminalIntentInput = z.infer<typeof createTerminalIntentSchema>;
export type RefundInput = z.infer<typeof refundSchema>;
export type Address = z.infer<typeof addressSchema>;
