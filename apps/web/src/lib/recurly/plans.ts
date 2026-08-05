import type { AccountPurchase, Client, PlanRampInterval } from "recurly";

import {
  DEFAULT_CURRENCY,
  getRecurlyClient,
  isRecurlyConfigured,
  recurlyCodeId,
} from "@/lib/recurly/client";
import { cacheLife } from "next/cache";

export type RecurlyPlanPricing = {
  unitAmount: number;
  intervalUnit: string;
  intervalLength: number;
  couponDiscountedAmount?: number;
};

// Stub used only for coupon discount preview calls — never processes real payments.
const PRICING_PREVIEW_ACCOUNT: AccountPurchase = {
  code: "pricing-preview",
  billingInfo: {
    firstName: "Preview",
    lastName: "User",
    number: "4111111111111111",
    month: "12",
    year: "2030",
    address: {
      street1: "123 Main St",
      city: "New York",
      region: "NY",
      postalCode: "10001",
      country: "US",
    },
  },
};

async function previewCouponDiscount(
  client: Client,
  planCode: string,
  couponCode: string,
): Promise<number | undefined> {
  try {
    const purchase = await client.previewPurchase({
      currency: DEFAULT_CURRENCY,
      account: PRICING_PREVIEW_ACCOUNT,
      subscriptions: [{ planCode }],
      couponCodes: [couponCode],
    });
    return purchase.chargeInvoice?.subtotalAfterDiscount ?? undefined;
  } catch {
    // Invalid coupon or preview failed — fall back to base price.
    return undefined;
  }
}

// Recurly omits `unitAmount` on the base currency entry for plans using the
// "ramp" pricing model — the price instead lives per-interval here. Use the
// first interval (the plan's starting rate) as the representative price.
function resolveRampUnitAmount(
  rampIntervals: PlanRampInterval[] | null | undefined,
): number | undefined {
  const firstInterval = rampIntervals?.[0];
  return (
    firstInterval?.currencies?.find((c) => c.currency === DEFAULT_CURRENCY)
      ?.unitAmount ?? undefined
  );
}

export async function fetchRecurlyPlanPricing(
  planCode: string,
  couponCode?: string | null,
): Promise<RecurlyPlanPricing | null> {
  "use cache: remote";

  cacheLife("minutes");

  if (!isRecurlyConfigured()) {
    return null;
  }

  const client = getRecurlyClient();
  const plan = await client.getPlan(recurlyCodeId(planCode));
  const usdPricing = plan.currencies?.find(
    (c) => c.currency === DEFAULT_CURRENCY,
  );
  const unitAmount =
    usdPricing?.unitAmount ?? resolveRampUnitAmount(plan.rampIntervals);
  if (unitAmount == null) {
    return null;
  }
  const intervalUnit = plan.intervalUnit ?? "months";
  const intervalLength = plan.intervalLength ?? 1;

  const trimmedCoupon = couponCode?.trim() ?? null;
  if (trimmedCoupon == null || trimmedCoupon.length === 0) {
    return { unitAmount, intervalUnit, intervalLength };
  }

  const couponDiscountedAmount = await previewCouponDiscount(
    client,
    planCode,
    trimmedCoupon,
  );
  if (couponDiscountedAmount != null && couponDiscountedAmount < unitAmount) {
    return { unitAmount, intervalUnit, intervalLength, couponDiscountedAmount };
  }
  return { unitAmount, intervalUnit, intervalLength };
}
