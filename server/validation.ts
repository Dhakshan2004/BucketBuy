import { z } from 'zod';

export const PRODUCT_CATEGORIES = [
  'Fresh Produce',
  'Dairy & Eggs',
  'Millets & Staples',
  'Snacks & Drinks',
  'Household',
] as const;

export const DIETARY_TAGS = ['Organic', 'Vegan', 'High Protein'] as const;

export const ORDER_STATUSES = [
  'Confirmed',
  'Packing',
  'Out for Delivery',
  'Delivered',
] as const;

export const ALLOWED_SLOTS = [
  'Express 15–20 mins',
  'Evening 5–7 PM',
  'Morning 7–9 AM',
] as const;

export const ALLOWED_PAYMENTS = ['UPI', 'Card', 'Cash on Delivery'] as const;

export const createProductSchema = z.object({
  name: z.string().trim().min(2, 'Product name must be at least 2 characters').max(80),
  category: z.enum(PRODUCT_CATEGORIES),
  price: z.number().finite().int().min(10).max(50000),
  mrp: z.number().finite().int().min(10).max(60000).optional(),
  stock: z.number().finite().int().min(0).max(10000),
  unit: z.string().trim().min(1).max(30).optional(),
  tags: z.array(z.enum(DIETARY_TAGS)).max(3).optional(),
});

export const updateStockSchema = z.union([
  z.object({
    delta: z.number().finite().int().min(-500).max(500),
  }),
  z.object({
    stock: z.number().finite().int().min(0).max(10000),
  }),
]);

export const createOrderSchema = z.object({
  customer: z.string().trim().min(1).max(80),
  address: z.string().trim().min(3).max(180),
  slot: z.enum(ALLOWED_SLOTS).default('Express 15–20 mins'),
  paymentMethod: z.enum(ALLOWED_PAYMENTS).default('UPI'),
  promoCode: z.string().trim().max(32).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1).max(64),
        qty: z.number().finite().int().min(1).max(50),
      })
    )
    .min(1, 'Cart must contain at least one item')
    .max(50),
});

export const updateOrderItemSchema = z.object({
  itemIndex: z.number().finite().int().min(0).max(100),
  picked: z.boolean().optional(),
  substituted: z.boolean().optional(),
});

export const updateOrderStatusSchema = z.object({
  stepIndex: z.number().finite().int().min(0).max(3),
});

export const riderCompleteSchema = z.object({
  orderId: z.string().trim().min(1).max(32).optional(),
  otp: z.string().trim().regex(/^\d{4}$/, 'OTP must be a 4-digit code'),
});

export const safeIdSchema = z
  .string()
  .trim()
  .min(1)
  .max(64)
  .regex(/^[a-zA-Z0-9_-]+$/, 'Invalid identifier');

export function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
