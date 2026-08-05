import jwt from "jsonwebtoken";
import { getT, initServerI18next } from "next-i18next/server";
import type { Invoice, Subscription } from "recurly";

import { env } from "@/env";
import { computeDiscountPercent } from "@/lib/currency";
import type {
  CheckoutSessionClaims,
  UpsellSessionClaims,
} from "@/lib/checkout-session";
import type {
  CheckoutPricingResponse,
  CheckoutUpsellDisplay,
} from "@/lib/checkout/session-schemas";
import { writeLease } from "@/lib/entitlements";
import { getClerkUserId, getRecurlyAccountId } from "@/lib/identity";
import i18nConfig from "@/lib/i18n/config";
import {
  getRecurlyClient,
  isRecurlyConfigured,
  recurlyCodeId,
} from "@/lib/recurly/client";
import { readCustomField } from "@/lib/recurly/custom-fields";
import { mapRecurlyError } from "@/lib/recurly/errors";
import type { ErrorCode } from "@/lib/recurly/errors";
import { fetchRecurlyPlanPricing } from "@/lib/recurly/plans";

initServerI18next(i18nConfig);

export const UPSELL_PLAN_CODE_FIELD = "upsell_plan_code";
export const UPSELL_TOKEN_TTL_SECONDS = 3600;

type UpsellFailureCode = ErrorCode | "NOT_CONFIGURED";

export type UpsellFailure = {
  ok: false;
  code: UpsellFailureCode;
  message: string;
  httpStatus: number;
  details?: Record<string, unknown>;
};

export type UpsellSessionResult =
  | UpsellFailure
  | {
      ok: true;
      pricing: CheckoutPricingResponse;
      claims: UpsellSessionClaims;
    };

export type UpsellSubscribeResult =
  | UpsellFailure
  | {
      ok: true;
      response: {
        kind: "upsell";
        subscriptionId: string;
        planCode: string;
        invoiceNumber: string;
        accountCreated: false;
      };
    };

type GiftTokenClaims = {
  typ: "gift";
  subscriptionId: string;
  sub: string;
  iat: number;
  exp: number;
};

export type UpsellSessionInput = {
  subscriptionId: string;
};

function getCheckoutJwtSecret(): string {
  const secret = env.APP_JWT_SECRET;
  if (secret == null || secret.length === 0) {
    throw new Error("Missing APP_JWT_SECRET. Set it in apps/web/.env.local.");
  }
  return secret;
}

export function signGiftToken(input: {
  subscriptionId: string;
  clerkUserId: string;
}): string {
  const now = Math.floor(Date.now() / 1000);
  const claims: GiftTokenClaims = {
    typ: "gift",
    subscriptionId: input.subscriptionId,
    sub: input.clerkUserId,
    iat: now,
    exp: now + UPSELL_TOKEN_TTL_SECONDS,
  };
  return jwt.sign(claims, getCheckoutJwtSecret(), { algorithm: "HS256" });
}

function toCents(amount: number | null | undefined): number {
  if (amount == null) {
    return 0;
  }
  return Math.round(amount * 100);
}

function intervalWeeks(intervalUnit: string, intervalLength: number): number {
  if (intervalUnit === "years") {
    return intervalLength * 52;
  }
  if (intervalUnit === "months") {
    return intervalLength * (52 / 12);
  }
  if (intervalUnit === "days") {
    return intervalLength / 7;
  }
  return intervalLength;
}

function toWeeklyCents(
  unitAmountCents: number,
  intervalUnit: string,
  intervalLength: number,
): number {
  const weeks = intervalWeeks(intervalUnit, intervalLength);
  if (weeks <= 0) {
    return unitAmountCents;
  }
  return Math.round(unitAmountCents / weeks);
}

function formatOfferExpiresAt(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function buildOfferExpiresAt(): string {
  const expiresAt = new Date();
  expiresAt.setMonth(expiresAt.getMonth() + 1);
  return formatOfferExpiresAt(expiresAt);
}

async function getSubscriptionAccountId(
  subscription: Subscription,
): Promise<string | null> {
  if (subscription.account?.id != null) {
    return subscription.account.id;
  }

  const accountCode = subscription.account?.code;
  if (accountCode == null) {
    return null;
  }

  const account = await getRecurlyClient().getAccount(
    recurlyCodeId(accountCode),
  );
  return account.id ?? null;
}

async function verifySubscriptionAccess(input: {
  subscriptionId: string;
  clerkUserId: string;
}): Promise<Subscription | null> {
  const subscription = await getRecurlyClient().getSubscription(
    input.subscriptionId,
  );
  const accountId = await getSubscriptionAccountId(subscription);
  if (accountId == null) {
    return null;
  }

  const userAccountId = await getRecurlyAccountId(input.clerkUserId);
  if (userAccountId !== accountId || userAccountId == null) {
    const account = await getRecurlyClient().getAccount(accountId);
    const accountClerkUserId = getClerkUserId(account);
    if (accountClerkUserId !== input.clerkUserId) {
      return null;
    }
  }

  return subscription;
}

async function resolveUpsellPlanCode(
  subscription: Subscription,
): Promise<string | null> {
  const currentPlanCode = subscription.plan?.code;
  if (currentPlanCode == null) {
    return null;
  }

  const currentPlan = await getRecurlyClient().getPlan(
    recurlyCodeId(currentPlanCode),
  );
  return readCustomField(currentPlan.customFields, UPSELL_PLAN_CODE_FIELD);
}

function buildUpsellDisplay(input: {
  subscriptionId: string;
  currentPlanCode: string;
  upsellPlanCode: string;
  planName: string;
  currentUnitAmountCents: number;
  currentIntervalUnit: string;
  currentIntervalLength: number;
  upsellUnitAmountCents: number;
  upsellIntervalUnit: string;
  upsellIntervalLength: number;
  dueTodayCents: number;
  subtotalCents: number;
  taxCents: number | null;
}): CheckoutUpsellDisplay {
  const currentWeeklyCents = toWeeklyCents(
    input.currentUnitAmountCents,
    input.currentIntervalUnit,
    input.currentIntervalLength,
  );
  const upsellWeeklyCents = toWeeklyCents(
    input.upsellUnitAmountCents,
    input.upsellIntervalUnit,
    input.upsellIntervalLength,
  );
  const weeklyDeltaCents = Math.abs(upsellWeeklyCents - currentWeeklyCents);
  const savedCents = Math.max(
    0,
    input.upsellUnitAmountCents - input.dueTodayCents,
  );

  return {
    subscriptionId: input.subscriptionId,
    currentPlanCode: input.currentPlanCode,
    upsellPlanCode: input.upsellPlanCode,
    planName: input.planName,
    offerExpiresAt: buildOfferExpiresAt(),
    pricePerWeek: weeklyDeltaCents,
    savingsAmount: savedCents,
    weeklyPrice: upsellWeeklyCents,
    discountPercent:
      computeDiscountPercent(
        input.subtotalCents,
        input.dueTodayCents,
        input.taxCents,
      ) ?? 0,
    dueToday: input.dueTodayCents,
    savedAmount: savedCents,
  };
}

function mapInvoiceToUpsellPricing(
  invoice: Invoice,
  upsell: CheckoutUpsellDisplay,
): CheckoutPricingResponse {
  const lineItems = (invoice.lineItems ?? []).map((lineItem) => ({
    description: lineItem.description ?? "",
    amountCents: toCents(lineItem.amount),
  }));
  const subtotalCents = toCents(
    invoice.subtotalAfterDiscount ?? invoice.subtotal,
  );
  const taxCents = invoice.tax == null ? null : toCents(invoice.tax);

  return {
    lineItems,
    subtotalCents,
    taxCents,
    totalCents: toCents(invoice.total),
    currency: "USD",
    upsell,
  };
}

function buildUpsellPricing(input: {
  subscriptionId: string;
  currentPlanCode: string;
  upsellPlanCode: string;
  currentPricing: NonNullable<
    Awaited<ReturnType<typeof fetchRecurlyPlanPricing>>
  >;
  upsellPricing: NonNullable<
    Awaited<ReturnType<typeof fetchRecurlyPlanPricing>>
  >;
  upsellPlanName: string;
  preview: Awaited<
    ReturnType<ReturnType<typeof getRecurlyClient>["previewSubscriptionChange"]>
  >;
}): CheckoutPricingResponse | null {
  const chargeInvoice = input.preview.invoiceCollection?.chargeInvoice;
  if (chargeInvoice == null) {
    return null;
  }

  const dueTodayCents = toCents(chargeInvoice.total);
  const subtotalCents = toCents(
    chargeInvoice.subtotalAfterDiscount ?? chargeInvoice.subtotal,
  );
  const taxCents =
    chargeInvoice.tax == null ? null : toCents(chargeInvoice.tax);

  const upsell = buildUpsellDisplay({
    subscriptionId: input.subscriptionId,
    currentPlanCode: input.currentPlanCode,
    upsellPlanCode: input.upsellPlanCode,
    planName: input.upsellPlanName,
    currentUnitAmountCents: toCents(input.currentPricing.unitAmount),
    currentIntervalUnit: input.currentPricing.intervalUnit,
    currentIntervalLength: input.currentPricing.intervalLength,
    upsellUnitAmountCents: toCents(input.upsellPricing.unitAmount),
    upsellIntervalUnit: input.upsellPricing.intervalUnit,
    upsellIntervalLength: input.upsellPricing.intervalLength,
    dueTodayCents,
    subtotalCents,
    taxCents,
  });

  return mapInvoiceToUpsellPricing(chargeInvoice, upsell);
}

async function loadUpsellPricing(
  subscriptionId: string,
  subscription: Subscription,
): Promise<CheckoutPricingResponse | null> {
  const currentPlanCode = subscription.plan?.code;
  if (currentPlanCode == null) {
    return null;
  }

  const upsellPlanCode = await resolveUpsellPlanCode(subscription);
  if (upsellPlanCode == null) {
    return null;
  }

  const client = getRecurlyClient();

  const [currentPricing, upsellPricing, upsellPlan, preview] =
    await Promise.all([
      fetchRecurlyPlanPricing(currentPlanCode),
      fetchRecurlyPlanPricing(upsellPlanCode),
      client.getPlan(recurlyCodeId(upsellPlanCode)),
      client.previewSubscriptionChange(subscriptionId, {
        planCode: upsellPlanCode,
        timeframe: "now",
      }),
    ]);

  if (currentPricing == null || upsellPricing == null) {
    return null;
  }

  return buildUpsellPricing({
    subscriptionId,
    currentPlanCode,
    upsellPlanCode,
    currentPricing,
    upsellPricing,
    upsellPlanName: upsellPlan.name ?? upsellPlanCode,
    preview,
  });
}

function notConfiguredFailure(
  t: (key: string) => string,
): Extract<UpsellFailure, { ok: false }> {
  return {
    ok: false,
    code: "NOT_CONFIGURED",
    message: t("errors.notConfigured"),
    httpStatus: 503,
  };
}

function forbiddenFailure(
  t: (key: string) => string,
): Extract<UpsellFailure, { ok: false }> {
  return {
    ok: false,
    code: "FORBIDDEN",
    message: t("errors.forbidden"),
    httpStatus: 403,
  };
}

function notFoundFailure(
  t: (key: string) => string,
): Extract<UpsellFailure, { ok: false }> {
  return {
    ok: false,
    code: "NOT_FOUND",
    message: t("errors.notFound"),
    httpStatus: 404,
  };
}

export async function createUpsellCheckoutSession(
  input: UpsellSessionInput,
  authenticatedUserId: string | null,
): Promise<UpsellSessionResult> {
  const { t } = await getT("checkout", { lng: "en" });

  if (!isRecurlyConfigured()) {
    return notConfiguredFailure(t);
  }

  if (authenticatedUserId == null) {
    return forbiddenFailure(t);
  }
  const clerkUserId = authenticatedUserId;

  try {
    const subscription = await verifySubscriptionAccess({
      subscriptionId: input.subscriptionId,
      clerkUserId,
    });
    if (subscription == null) {
      return forbiddenFailure(t);
    }

    const pricing = await loadUpsellPricing(input.subscriptionId, subscription);
    if (pricing?.upsell == null) {
      return notFoundFailure(t);
    }

    return {
      ok: true,
      pricing,
      claims: {
        kind: "upsell",
        subscriptionId: input.subscriptionId,
        planCode: pricing.upsell.upsellPlanCode,
        currentPlanCode: pricing.upsell.currentPlanCode,
        clerkUserId,
      },
    };
  } catch (error: unknown) {
    const mapped = await mapRecurlyError(error);
    return {
      ok: false,
      code: mapped.code,
      message: mapped.message,
      httpStatus: mapped.httpStatus,
    };
  }
}

export function verifyUpsellSessionActor(
  claims: Extract<CheckoutSessionClaims, { kind: "upsell" }>,
  authenticatedUserId: string | null,
): boolean {
  if (authenticatedUserId == null) {
    return true;
  }

  return authenticatedUserId === claims.clerkUserId;
}

export async function completeUpsellCheckout(
  claims: Extract<CheckoutSessionClaims, { kind: "upsell" }>,
  authenticatedUserId: string | null,
): Promise<UpsellSubscribeResult> {
  const { t } = await getT("checkout", { lng: "en" });

  if (!isRecurlyConfigured()) {
    return notConfiguredFailure(t);
  }

  if (!verifyUpsellSessionActor(claims, authenticatedUserId)) {
    return forbiddenFailure(t);
  }

  try {
    const subscription = await verifySubscriptionAccess({
      subscriptionId: claims.subscriptionId,
      clerkUserId: claims.clerkUserId,
    });
    if (subscription == null) {
      return forbiddenFailure(t);
    }

    const upsellPlanCode = await resolveUpsellPlanCode(subscription);
    if (upsellPlanCode == null || upsellPlanCode !== claims.planCode) {
      return {
        ok: false,
        code: "VALIDATION_ERROR",
        message: t("errors.validationFailed"),
        httpStatus: 400,
      };
    }

    const change = await getRecurlyClient().createSubscriptionChange(
      claims.subscriptionId,
      {
        planCode: upsellPlanCode,
        timeframe: "now",
      },
    );

    await writeLease(claims.clerkUserId);

    const invoiceNumber =
      change.invoiceCollection?.chargeInvoice?.number ?? "0";

    return {
      ok: true,
      response: {
        kind: "upsell",
        subscriptionId: claims.subscriptionId,
        planCode: upsellPlanCode,
        invoiceNumber,
        accountCreated: false,
      },
    };
  } catch (error: unknown) {
    const mapped = await mapRecurlyError(error);
    return {
      ok: false,
      code: mapped.code,
      message: mapped.message,
      httpStatus: mapped.httpStatus,
      details: mapped.details,
    };
  }
}
