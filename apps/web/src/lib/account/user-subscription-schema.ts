import { z } from "zod";

import type { UserSubscription } from "@/lib/account/subscription";
import type { FormattedAddress } from "@/lib/address/map-address";
import type { StoredPaymentMethod } from "@/lib/billing/map-payment-method";
import { storedPaymentMethodTypes } from "@/lib/billing/map-payment-method";

const formattedAddressSchema: z.ZodType<FormattedAddress> = z.object({
  street1: z.string().optional(),
  street2: z.string().optional(),
  city: z.string().optional(),
  region: z.string().optional(),
  postalCode: z.string().optional(),
  country: z.string().optional(),
  lines: z.array(z.string()),
});

const storedPaymentMethodSchema: z.ZodType<StoredPaymentMethod> = z.object({
  billingInfoId: z.string(),
  type: z.enum(storedPaymentMethodTypes),
  brand: z.string().optional(),
  last4: z.string().optional(),
  expMonth: z.number().optional(),
  expYear: z.number().optional(),
  isDefault: z.boolean(),
});

/**
 * Boundary validation for the /api/me/account response the client fetches
 * via AccountProvider's refetchSubscription.
 */
const userSubscriptionSchema: z.ZodType<UserSubscription> = z.object({
  planName: z.string(),
  status: z.enum(["active", "canceled"]),
  statusLabel: z.string(),
  renewalDate: z.string(),
  startDate: z.coerce.date().nullable(),
  priceLabel: z.string(),
  benefits: z.array(z.string()),
  planCode: z.string(),
  billingAddress: formattedAddressSchema.nullable(),
  paymentMethod: storedPaymentMethodSchema.nullable(),
});

export const accountResponseSchema = z.object({
  subscription: userSubscriptionSchema.nullable(),
});
