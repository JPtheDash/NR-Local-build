import { isRelativeUrl } from "@nr/shared/redirect";
import { z } from "zod";

const daisyChainIdSchema = z.string().min(1).max(128).optional();

const returnUrlSchema = z
  .string()
  .max(2048)
  .refine(isRelativeUrl, { message: "returnUrl must be a relative path" })
  .optional();

export const checkoutSessionRequestSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("plan"),
    planCode: z.string().min(1),
    addonCodes: z.array(z.string().min(1)).optional(),
    couponCode: z.string().min(1).optional(),
    ref: z.string().max(64).optional(),
    daisyChainId: daisyChainIdSchema,
    returnUrl: returnUrlSchema,
  }),
  z.object({
    kind: z.literal("gift"),
    giftPlanCode: z.string().min(1),
    ref: z.string().max(64).optional(),
    daisyChainId: daisyChainIdSchema,
  }),
  z.object({
    kind: z.literal("donate"),
    amountCents: z.number().int(),
    donationConfigurationId: z.string().min(1).max(128),
    ref: z.string().max(64).optional(),
    daisyChainId: daisyChainIdSchema,
  }),
  z.object({
    kind: z.literal("credits"),
    creditItemCode: z.string().min(1),
    ref: z.string().max(64).optional(),
    daisyChainId: daisyChainIdSchema,
  }),
  z.object({
    kind: z.literal("pdf"),
    articleIds: z.array(z.string().min(1)).min(1).max(12),
    recommId: z.string().min(1).max(256).optional(),
    ref: z.string().max(64).optional(),
    daisyChainId: daisyChainIdSchema,
  }),
  z.object({
    kind: z.literal("upsell"),
    subscriptionId: z.string().min(1),
  }),
]);

export type CheckoutSessionRequest = z.infer<
  typeof checkoutSessionRequestSchema
>;

const checkoutCouponResultSchema = z.object({
  code: z.string(),
  accepted: z.boolean(),
  reason: z.string().optional(),
});

export type CheckoutCouponResult = z.infer<typeof checkoutCouponResultSchema>;

export const checkoutUpsellDisplaySchema = z.object({
  subscriptionId: z.string(),
  currentPlanCode: z.string(),
  upsellPlanCode: z.string(),
  planName: z.string(),
  offerExpiresAt: z.string(),
  pricePerWeek: z.number(),
  savingsAmount: z.number(),
  weeklyPrice: z.number(),
  discountPercent: z.number(),
  dueToday: z.number(),
  savedAmount: z.number(),
});

export type CheckoutUpsellDisplay = z.infer<typeof checkoutUpsellDisplaySchema>;

export const checkoutPricingResponseSchema = z.object({
  lineItems: z.array(
    z.object({ description: z.string(), amountCents: z.number() }),
  ),
  subtotalCents: z.number(),
  taxCents: z.number().nullable(),
  totalCents: z.number(),
  coupon: checkoutCouponResultSchema.optional(),
  currency: z.literal("USD"),
  upsell: checkoutUpsellDisplaySchema.optional(),
  returnUrl: z.string().optional(),
});

export type CheckoutPricingResponse = z.infer<
  typeof checkoutPricingResponseSchema
>;

export const checkoutSessionResponseSchema =
  checkoutPricingResponseSchema.extend({ sessionToken: z.string() });

export type CheckoutSessionResponse = z.infer<
  typeof checkoutSessionResponseSchema
>;

export const lookupEmailResponseSchema = z.object({ exists: z.boolean() });

export type LookupEmailResponse = z.infer<typeof lookupEmailResponseSchema>;
