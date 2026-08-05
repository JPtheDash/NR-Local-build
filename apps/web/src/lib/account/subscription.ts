import { getT } from "next-i18next/server";

import type { FormattedAddress } from "@/lib/address/map-address";
import { mapAddress } from "@/lib/address/map-address";
import {
  resolvePrimaryLiveSubscription,
  resolveSubscriptionStatus,
} from "@/lib/account/primary-subscription";
import type { SubscriptionStatus } from "@/lib/account/primary-subscription";
import type { StoredPaymentMethod } from "@/lib/billing/map-payment-method";
import { mapBillingInfoToPaymentMethod } from "@/lib/billing/map-payment-method";
import { getSubscriptionBillingInfo } from "@/lib/billing/payment-methods";
import { formatPlanPrice } from "@/lib/recurly/format-plan-price";
import { fetchRecurlyPlanPricing } from "@/lib/recurly/plans";
import { getSubscriptionPlanByCode } from "@/sanity/get-subscription-plan-by-code";
import { getRecurlyAccountId } from "../identity";

export type UserSubscription = Readonly<{
  planName: string;
  status: Exclude<SubscriptionStatus, "expired">;
  statusLabel: string;
  renewalDate: string;
  startDate: Date | null;
  priceLabel: string;
  benefits: readonly string[];
  planCode: string;
  billingAddress: FormattedAddress | null;
  paymentMethod: StoredPaymentMethod | null;
}>;

export type UserSubscriptionResult = Readonly<{
  subscription: UserSubscription | null;
}>;

export class MissingBillingInfoError extends Error {
  constructor(subscriptionId: string) {
    super(`No billing info found for subscription ${subscriptionId}`);
    this.name = "MissingBillingInfoError";
  }
}

function formatRenewalDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

async function resolveStatusLabel(
  status: Exclude<SubscriptionStatus, "expired">,
): Promise<string> {
  const { t } = await getT("account-summary", { lng: "en" });
  return t(`status.${status}`);
}

async function resolvePriceLabel(
  planCode: string,
  subscriptionUnitAmount: number | null | undefined,
): Promise<string> {
  const pricing = await fetchRecurlyPlanPricing(planCode);
  if (pricing == null) {
    return "";
  }
  return formatPlanPrice(
    subscriptionUnitAmount ?? pricing.unitAmount,
    pricing.intervalUnit,
    pricing.intervalLength,
  );
}

function getPlanDisplayName(planMetadata: unknown, fallback: string): string {
  if (
    typeof planMetadata === "object" &&
    planMetadata != null &&
    "displayName" in planMetadata &&
    typeof planMetadata.displayName === "string"
  ) {
    return planMetadata.displayName;
  }
  return fallback;
}

function getPlanBenefits(planMetadata: unknown): readonly string[] {
  if (
    typeof planMetadata === "object" &&
    planMetadata != null &&
    "benefits" in planMetadata &&
    Array.isArray(planMetadata.benefits) &&
    planMetadata.benefits.every((item) => typeof item === "string")
  ) {
    return planMetadata.benefits;
  }
  return [];
}

export async function getCurrentUserSubscription(
  clerkUserId: string,
): Promise<UserSubscriptionResult> {
  const accountId = await getRecurlyAccountId(clerkUserId);

  if (accountId == null) {
    return { subscription: null };
  }

  const subscription = await resolvePrimaryLiveSubscription(accountId);
  if (subscription == null) {
    return { subscription: null };
  }

  const planCode = subscription.plan?.code;
  const renewalAt = subscription.currentPeriodEndsAt;
  if (planCode == null || renewalAt == null) {
    return { subscription: null };
  }

  const now = Math.floor(Date.now() / 1000);
  const status = resolveSubscriptionStatus(subscription, now);
  if (status === "expired" || status == null) {
    return { subscription: null };
  }

  const subscriptionBillingInfo = await getSubscriptionBillingInfo(
    accountId,
    subscription,
  );
  if (subscriptionBillingInfo == null) {
    throw new MissingBillingInfoError(subscription.id ?? "unknown");
  }

  const paymentMethod = mapBillingInfoToPaymentMethod(subscriptionBillingInfo);
  const billingAddress = mapAddress(subscriptionBillingInfo.address) ?? null;

  const [planMetadata, statusLabel, priceLabel]: [unknown, string, string] =
    await Promise.all([
      getSubscriptionPlanByCode(planCode),
      resolveStatusLabel(status),
      resolvePriceLabel(planCode, subscription.unitAmount),
    ]);

  return {
    subscription: {
      planName: getPlanDisplayName(planMetadata, planCode),
      status,
      statusLabel,
      renewalDate: formatRenewalDate(renewalAt),
      startDate:
        subscription.activatedAt ?? subscription.currentTermStartedAt ?? null,
      priceLabel,
      benefits: getPlanBenefits(planMetadata),
      planCode,
      billingAddress,
      paymentMethod,
    },
  };
}
