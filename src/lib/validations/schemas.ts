import { z } from 'zod';

export const newsletterSchema = z.object({
  email: z.string().trim().min(1, 'Email address is required').email('Enter a valid email address'),
});

export const cartAddLineSchema = z.object({
  merchandiseId: z.string().trim().min(1, 'Variant ID is required'),
  quantity: z.number().int().min(1).max(20).default(1),
});

export const cartUpdateLineSchema = z.object({
  lineId: z.string().trim().min(1, 'Cart line ID is required'),
  quantity: z.number().int().min(0).max(20),
});

export const cartRemoveLineSchema = z.object({
  lineIds: z.array(z.string().trim().min(1)).min(1, 'At least one line ID is required'),
});

export const discountCodeSchema = z.object({
  code: z.string().trim().max(40),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required').max(60),
  lastName: z.string().trim().min(1, 'Last name is required').max(60),
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(100),
  acceptsMarketing: z.boolean().optional(),
});

export const addressSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required').max(60),
  lastName: z.string().trim().min(1, 'Last name is required').max(60),
  address1: z.string().trim().min(3, 'Street address is required').max(140),
  address2: z.string().trim().max(140).optional(),
  city: z.string().trim().min(1, 'City is required').max(80),
  province: z.string().trim().min(1, 'State / Province is required').max(80),
  zip: z.string().trim().min(2, 'Postal code is required').max(20),
  country: z.string().trim().min(2, 'Country is required').max(80),
  phone: z.string().trim().max(30).optional(),
});

export type NewsletterInput = z.infer<typeof newsletterSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type AddressInput = z.infer<typeof addressSchema>;
