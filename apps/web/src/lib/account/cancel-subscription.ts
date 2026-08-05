import { getT } from "next-i18next/server";
import type { Subscription } from "recurly";

import {
  resolveLiveSubscription,
  resolvePrimaryLiveSubscription,
} from "@/lib/account/primary-subscription";
import { formatCents } from "@/lib/currency";
import { writeLease } from "@/lib/entitlements";
import { formatLongDate } from "@/lib/format-date";
import { getRecurlyAccountId } from "@/lib/identity";
import type { ErrorCode } from "@/lib/recurly/errors";
import { mapRecurlyError } from "@/lib/recurly/errors";
import {
  getRecurlyClient,
  isRecurlyConfigured,
  recurlyCodeId,
} from "@/lib/recurly/client";
import { readCustomField } from "@/lib/recurly/custom-fields";
import { fetchRecurlyPlanPricing } from "@/lib/recurly/plans";
import type { RecurlyPlanPricing } from "@/lib/recurly/plans";

export const RETENTION_COUPON_CODE_FIELD = "retention_coupon_code";
export const RETENTION_MONTHLY_PLAN_CODE_FIELD = "retention_monthly_plan_code";

export const RETENTION_OFFER_IDS = [
  "half-price",
  "pause",
  "switch-monthly",
] as const;

export type RetentionOfferId = (typeof RETENTION_OFFER_IDS)[number];

export type CancelSubscriptionRetentionOffer = Readonly<{
  id: RetentionOfferId;
  priceLabel: string | null;
  originalPriceLabel: string | null;
  available: boolean;
}>;

export type CancellationSummary = Readonly<{
  subscriptionId: string;
  planCode: string;
  planName: string;
  accessUntil: string;
  lossOfAccessItems: readonly string[];
}>;

export type CancelSubscriptionMutationSuccess = Readonly<{
  ok: true;
  summary: CancellationSummary;
}>;

export type CancelSubscriptionMutationFailure = Readonly<{
  ok: false;
  code: ErrorCode;
  message: string;
  httpStatus: number;
  details?: Record<string, unknown>;
}>;

export type CancelSubscriptionMutationResult =
  CancelSubscriptionMutationSuccess | CancelSubscriptionMutationFailure;

async function formatPricingLabel(
  pricing: RecurlyPlanPricing,
  amount = pricing.couponDiscountedAmount ?? pricing.unitAmount,
): Promise<string> {
  const { t } = await getT("cancel-subscription", { lng: "en" });
  const price = formatCents(Math.round(amount * 100));

  if (pricing.intervalUnit === "months" && pricing.intervalLength === 1) {
    return t("pricePerMonth", { price });
  }
  if (pricing.intervalUnit === "months" && pricing.intervalLength === 12) {
    return t("pricePerYear", { price });
  }

  return price;
}

function deriveMonthlyPlanCode(planCode: string): string | null {
  if (planCode.includes("-annual")) {
    return planCode.replace("-annual", "-monthly");
  }
  if (planCode.endsWith("-annual")) {
    return planCode.replace(/-annual$/, "-monthly");
  }
  return null;
}

async function resolveRetentionMonthlyPlanCode(
  planCode: string,
): Promise<string | null> {
  const plan = await getRecurlyClient().getPlan(recurlyCodeId(planCode));
  const configuredMonthlyPlanCode = readCustomField(
    plan.customFields,
    RETENTION_MONTHLY_PLAN_CODE_FIELD,
  );
  if (configuredMonthlyPlanCode != null) {
    return configuredMonthlyPlanCode;
  }

  const derivedMonthlyPlanCode = deriveMonthlyPlanCode(planCode);
  if (derivedMonthlyPlanCode === planCode) {
    return null;
  }
  if (derivedMonthlyPlanCode == null) {
    return null;
  }

  return derivedMonthlyPlanCode;
}

async function resolveRetentionCouponCode(
  planCode: string,
): Promise<string | null> {
  const plan = await getRecurlyClient().getPlan(recurlyCodeId(planCode));
  return readCustomField(plan.customFields, RETENTION_COUPON_CODE_FIELD);
}

function isAnnualPlan(pricing: RecurlyPlanPricing): boolean {
  return pricing.intervalUnit === "months" && pricing.intervalLength === 12;
}

async function buildHalfPriceOffer(
  planCode: string,
): Promise<CancelSubscriptionRetentionOffer> {
  const retentionCouponCode = await resolveRetentionCouponCode(planCode);
  const basePricing = await fetchRecurlyPlanPricing(planCode);
  if (
    retentionCouponCode == null ||
    basePricing == null ||
    !isAnnualPlan(basePricing)
  ) {
    return {
      id: "half-price",
      priceLabel: null,
      originalPriceLabel: null,
      available: false,
    };
  }

  const discountedPricing = await fetchRecurlyPlanPricing(
    planCode,
    retentionCouponCode,
  );
  if (
    discountedPricing?.couponDiscountedAmount == null ||
    discountedPricing.couponDiscountedAmount >= basePricing.unitAmount
  ) {
    return {
      id: "half-price",
      priceLabel: null,
      originalPriceLabel: null,
      available: false,
    };
  }

  const [priceLabel, originalPriceLabel] = await Promise.all([
    formatPricingLabel(
      discountedPricing,
      discountedPricing.couponDiscountedAmount,
    ),
    formatPricingLabel(basePricing, basePricing.unitAmount),
  ]);

  return {
    id: "half-price",
    priceLabel,
    originalPriceLabel,
    available: true,
  };
}

function buildPauseOffer(
  subscription: Subscription,
): CancelSubscriptionRetentionOffer {
  return {
    id: "pause",
    priceLabel: null,
    originalPriceLabel: null,
    available: subscription.state === "active",
  };
}

async function buildSwitchMonthlyOffer(
  planCode: string,
): Promise<CancelSubscriptionRetentionOffer> {
  const monthlyPlanCode = await resolveRetentionMonthlyPlanCode(planCode);
  if (monthlyPlanCode === planCode) {
    return {
      id: "switch-monthly",
      priceLabel: null,
      originalPriceLabel: null,
      available: false,
    };
  }
  if (monthlyPlanCode == null) {
    return {
      id: "switch-monthly",
      priceLabel: null,
      originalPriceLabel: null,
      available: false,
    };
  }

  const monthlyPricing = await fetchRecurlyPlanPricing(monthlyPlanCode);
  if (monthlyPricing == null) {
    return {
      id: "switch-monthly",
      priceLabel: null,
      originalPriceLabel: null,
      available: false,
    };
  }

  return {
    id: "switch-monthly",
    priceLabel: await formatPricingLabel(monthlyPricing),
    originalPriceLabel: null,
    available: true,
  };
}

async function buildRetentionOffers(
  subscription: Subscription,
  planCode: string,
): Promise<CancelSubscriptionRetentionOffer[]> {
  const [halfPrice, switchMonthly] = await Promise.all([
    buildHalfPriceOffer(planCode),
    buildSwitchMonthlyOffer(planCode),
  ]);

  return [halfPrice, buildPauseOffer(subscription), switchMonthly];
}

function buildCancellationSummary(
  subscriptionId: string,
  subscription: Subscription,
): CancellationSummary | null {
  const { currentPeriodEndsAt } = subscription;
  const planCode = subscription.plan?.code;
  if (currentPeriodEndsAt == null || planCode == null) {
    return null;
  }

  return {
    subscriptionId,
    planCode,
    planName: planCode,
    accessUntil: formatLongDate(currentPeriodEndsAt),
    lossOfAccessItems: [],
  };
}

async function mutationFailure(
  code: ErrorCode,
  messageKey: "noSubscription" | "validationError" | "notConfigured",
  httpStatus: number,
  details?: Record<string, unknown>,
): Promise<CancelSubscriptionMutationFailure> {
  const { t } = await getT("cancel-subscription", { lng: "en" });
  return {
    ok: false,
    code,
    message: t(`errors.${messageKey}`),
    httpStatus,
    ...(details == null ? {} : { details }),
  };
}

export async function getCancelSubscriptionRetentionOffers(
  clerkUserId: string,
): Promise<CancelSubscriptionRetentionOffer[] | null> {
  const accountId = await getRecurlyAccountId(clerkUserId);
  if (accountId == null) {
    return null;
  }

  const subscription = await resolvePrimaryLiveSubscription(accountId);
  if (subscription == null) {
    return null;
  }

  const planCode = subscription.plan?.code;
  if (planCode == null) {
    return null;
  }

  const retentionOffers = await buildRetentionOffers(subscription, planCode);

  return retentionOffers;
}

export async function cancelSubscription(
  clerkUserId: string,
  subscriptionId: string,
): Promise<CancelSubscriptionMutationResult> {
  if (!isRecurlyConfigured()) {
    return mutationFailure("INTERNAL", "notConfigured", 503);
  }

  const accountId = await getRecurlyAccountId(clerkUserId);
  if (accountId == null) {
    return mutationFailure("NOT_FOUND", "noSubscription", 404);
  }

  const subscription = await resolveLiveSubscription(accountId, subscriptionId);
  if (subscription == null) {
    return mutationFailure("NOT_FOUND", "noSubscription", 404);
  }

  const summary = buildCancellationSummary(subscriptionId, subscription);
  if (summary == null) {
    return mutationFailure("VALIDATION_ERROR", "validationError", 400);
  }

  try {
    await getRecurlyClient().cancelSubscription(subscriptionId, {
      body: { timeframe: "term_end" },
    });

    await writeLease(clerkUserId);
    return { ok: true, summary };
  } catch (error: unknown) {
    const mapped = await mapRecurlyError(error);
    return {
      ok: false,
      code: mapped.code,
      message: mapped.message,
      httpStatus: mapped.httpStatus,
      ...(mapped.details == null ? {} : { details: mapped.details }),
    };
  }
}
