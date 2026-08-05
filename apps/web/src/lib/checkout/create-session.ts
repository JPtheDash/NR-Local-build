import { randomUUID } from "node:crypto";

import { getT, initServerI18next } from "next-i18next/server";
import { errors as recurlyErrors } from "recurly";
import type { Invoice, InvoiceCollection } from "recurly";

import { listStoredPaymentMethods } from "@/lib/billing/payment-methods";
import { signCheckoutSession } from "@/lib/checkout-session";
import type { CheckoutSessionClaims } from "@/lib/checkout-session";
import {
  buildPreviewBody,
  buildSessionClaimsInput,
  sessionRequestDaisyChainFields,
} from "@/lib/checkout/build-session-claims";
import { getDefaultClaims } from "@/lib/checkout/default-claims";
import { upsertCheckoutResume } from "@/lib/checkout/resume";
import { PDF_BUNDLE_ITEM_CODE } from "@/lib/pdf-bundle/constants";
import { dbStore } from "@/lib/db/store";
import { validateBundleArticleIds } from "@/lib/pdf-bundle/validate-bundle-articles";
import type {
  CheckoutCouponResult,
  CheckoutPricingResponse,
  CheckoutSessionRequest,
} from "@/lib/checkout/session-schemas";
import { createUpsellCheckoutSession } from "@/lib/checkout/upsell";
import type { DonationConfiguration } from "@/lib/donate/configuration";
import { validateDonateSessionInput } from "@/lib/donate/session";
import { getRecurlyAccountId } from "@/lib/identity";
import i18nConfig from "@/lib/i18n/config";
import {
  getRecurlyClient,
  isRecurlyConfigured,
  recurlyCodeId,
} from "@/lib/recurly/client";
import { mapRecurlyError } from "@/lib/recurly/errors";
import { previewPurchase } from "@/lib/recurly/purchase";

export type {
  CheckoutCouponResult,
  CheckoutPricingResponse,
  CheckoutSessionRequest,
} from "@/lib/checkout/session-schemas";
export {
  checkoutPricingResponseSchema,
  checkoutSessionRequestSchema,
} from "@/lib/checkout/session-schemas";

initServerI18next(i18nConfig);

type CheckoutSessionFailure = Extract<
  CreateCheckoutSessionResult,
  { ok: false }
>;

export type CreateCheckoutSessionResult =
  | {
      ok: true;
      pricing: CheckoutPricingResponse;
      claims: CheckoutSessionClaims;
      sessionToken: string;
    }
  | {
      ok: false;
      code:
        | "NOT_CONFIGURED"
        | "NOT_FOUND"
        | "VALIDATION_ERROR"
        | "FORBIDDEN"
        | "INTERNAL";
      message: string;
      details?: Record<string, unknown>;
    };

type CheckoutTranslator = (
  key: string,
  options?: Record<string, string>,
) => string;

type ValidationResult =
  | { status: "invalid"; failure: CheckoutSessionFailure }
  | {
      status: "valid";
      couponResult?: CheckoutCouponResult;
      acceptedCouponCode?: string;
      donationConfiguration?: DonationConfiguration;
    };

function notFoundFailure(t: CheckoutTranslator): CheckoutSessionFailure {
  return {
    ok: false,
    code: "NOT_FOUND",
    message: t("errors.notFound"),
  };
}

function toCents(amount: number | null | undefined): number {
  if (amount == null) {
    return 0;
  }
  return Math.round(amount * 100);
}

function mapInvoiceToPricing(
  invoice: Invoice,
  options: { omitTax: boolean },
  coupon?: CheckoutCouponResult,
): CheckoutPricingResponse {
  const lineItems = (invoice.lineItems ?? []).map((lineItem) => ({
    description: lineItem.description ?? "",
    amountCents: toCents(lineItem.amount),
  }));

  const subtotalCents = toCents(invoice.subtotal);
  let taxCents: number | null = null;
  if (!options.omitTax && invoice.tax != null) {
    taxCents = toCents(invoice.tax);
  }
  const totalCents = options.omitTax
    ? toCents(invoice.subtotalAfterDiscount ?? invoice.subtotal)
    : toCents(invoice.total);

  return {
    lineItems,
    subtotalCents,
    taxCents,
    totalCents,
    ...(coupon == null ? {} : { coupon }),
    currency: "USD",
  };
}

function mapPreviewToPricing(
  preview: InvoiceCollection,
  options: { omitTax: boolean },
  coupon?: CheckoutCouponResult,
): CheckoutPricingResponse {
  const invoice = preview.chargeInvoice;
  if (invoice == null) {
    throw new Error("Recurly preview returned no charge invoice.");
  }
  return mapInvoiceToPricing(invoice, options, coupon);
}

async function fetchActivePlan(planCode: string) {
  try {
    const plan = await getRecurlyClient().getPlan(recurlyCodeId(planCode));
    if (plan.state !== "active") {
      return null;
    }
    return plan;
  } catch (error: unknown) {
    if (error instanceof recurlyErrors.NotFoundError) {
      return null;
    }
    throw error;
  }
}

async function fetchActiveItem(itemCode: string) {
  try {
    const item = await getRecurlyClient().getItem(recurlyCodeId(itemCode));
    if (item.state !== "active") {
      return null;
    }
    return item;
  } catch (error: unknown) {
    if (error instanceof recurlyErrors.NotFoundError) {
      return null;
    }
    throw error;
  }
}

async function validatePlanAddons(
  planCode: string,
  addonCodes: string[],
  t: CheckoutTranslator,
): Promise<CheckoutSessionFailure | null> {
  const client = getRecurlyClient();
  const planId = recurlyCodeId(planCode);

  for (const addonCode of addonCodes) {
    try {
      const addon = await client.getPlanAddOn(planId, recurlyCodeId(addonCode));
      if (addon.state !== "active") {
        return {
          ok: false,
          code: "VALIDATION_ERROR",
          message: t("errors.addonNotActive", { addonCode }),
          details: { addonCodes },
        };
      }
    } catch (error: unknown) {
      if (error instanceof recurlyErrors.NotFoundError) {
        return {
          ok: false,
          code: "VALIDATION_ERROR",
          message: t("errors.addonNotOnPlan", { addonCode }),
          details: { addonCodes },
        };
      }
      throw error;
    }
  }

  return null;
}

async function validateCoupon(
  couponCode: string,
  planCode: string,
  t: CheckoutTranslator,
): Promise<CheckoutCouponResult> {
  try {
    const coupon = await getRecurlyClient().getCoupon(
      recurlyCodeId(couponCode),
    );

    if (coupon.state !== "redeemable") {
      return {
        code: couponCode,
        accepted: false,
        reason: t("errors.couponNotRedeemable"),
      };
    }

    if (coupon.appliesToAllPlans !== true) {
      const applicablePlanCodes = (coupon.plans ?? [])
        .map((plan) => plan.code)
        .filter((code): code is string => code != null);

      if (!applicablePlanCodes.includes(planCode)) {
        return {
          code: couponCode,
          accepted: false,
          reason: t("errors.couponNotApplicable"),
        };
      }
    }

    return { code: couponCode, accepted: true };
  } catch (error: unknown) {
    if (error instanceof recurlyErrors.NotFoundError) {
      return {
        code: couponCode,
        accepted: false,
        reason: t("errors.couponNotFound"),
      };
    }
    throw error;
  }
}

async function validatePlanInput(
  input: Extract<CheckoutSessionRequest, { kind: "plan" }>,
  t: CheckoutTranslator,
): Promise<ValidationResult> {
  const plan = await fetchActivePlan(input.planCode);
  if (plan == null) {
    return { status: "invalid", failure: notFoundFailure(t) };
  }

  if (input.addonCodes != null && input.addonCodes.length > 0) {
    const addonFailure = await validatePlanAddons(
      input.planCode,
      input.addonCodes,
      t,
    );
    if (addonFailure != null) {
      return { status: "invalid", failure: addonFailure };
    }
  }

  if (input.couponCode == null) {
    return { status: "valid" };
  }

  const couponResult = await validateCoupon(
    input.couponCode,
    input.planCode,
    t,
  );
  if (couponResult.accepted) {
    return {
      status: "valid",
      couponResult,
      acceptedCouponCode: input.couponCode,
    };
  }

  return { status: "valid", couponResult };
}

// One-click purchase only: the pdf kind never collects payment details, so a
// session is refused up front unless the caller is signed in with a stored
// payment method. The subscribe path re-enforces this; here it is UX.
async function validatePdfInput(
  input: Extract<CheckoutSessionRequest, { kind: "pdf" }>,
  clerkUserId: string | null,
  t: CheckoutTranslator,
): Promise<ValidationResult> {
  if (clerkUserId == null) {
    return {
      status: "invalid",
      failure: {
        ok: false,
        code: "FORBIDDEN",
        message: t("errors.pdfBundleRequiresAuth"),
      },
    };
  }

  const paymentMethods = await listStoredPaymentMethods(clerkUserId);
  if (paymentMethods.length === 0) {
    return {
      status: "invalid",
      failure: {
        ok: false,
        code: "FORBIDDEN",
        message: t("errors.pdfBundleRequiresStoredPayment"),
      },
    };
  }

  if (!(await validateBundleArticleIds(input.articleIds))) {
    return {
      status: "invalid",
      failure: {
        ok: false,
        code: "VALIDATION_ERROR",
        message: t("errors.pdfBundleArticlesInvalid"),
      },
    };
  }

  const item = await fetchActiveItem(PDF_BUNDLE_ITEM_CODE);
  return item == null
    ? { status: "invalid", failure: notFoundFailure(t) }
    : { status: "valid" };
}

async function validateDonateInput(
  input: Extract<CheckoutSessionRequest, { kind: "donate" }>,
  t: CheckoutTranslator,
): Promise<ValidationResult> {
  const result = await validateDonateSessionInput(input, {
    invalidAmount: t("errors.invalidDonationAmount"),
    notFound: t("errors.notFound"),
  });

  if (result.status === "valid") {
    return { status: "valid", donationConfiguration: result.config };
  }

  return {
    status: "invalid",
    failure: {
      ok: false,
      code: result.code,
      message: result.message,
    },
  };
}

async function validateCheckoutInput(
  input: CheckoutSessionRequest,
  clerkUserId: string | null,
  t: CheckoutTranslator,
): Promise<ValidationResult> {
  if (input.kind === "upsell") {
    return { status: "valid" };
  }

  if (input.kind === "plan") {
    return validatePlanInput(input, t);
  }

  if (input.kind === "gift") {
    const plan = await fetchActivePlan(input.giftPlanCode);
    return plan == null
      ? { status: "invalid", failure: notFoundFailure(t) }
      : { status: "valid" };
  }

  if (input.kind === "donate") {
    return validateDonateInput(input, t);
  }

  if (input.kind === "pdf") {
    return validatePdfInput(input, clerkUserId, t);
  }

  const item = await fetchActiveItem(input.creditItemCode);
  return item == null
    ? { status: "invalid", failure: notFoundFailure(t) }
    : { status: "valid" };
}

function logCheckoutSessionError(
  error: unknown,
  input: CheckoutSessionRequest,
): void {
  // eslint-disable-next-line no-console
  console.error("Checkout session creation failed", {
    error,
    kind: input.kind,
    ...(input.kind === "plan"
      ? { planCode: input.planCode, addonCount: input.addonCodes?.length ?? 0 }
      : {}),
    ...(input.kind === "gift" ? { giftPlanCode: input.giftPlanCode } : {}),
    ...(input.kind === "donate"
      ? {
          amountCents: input.amountCents,
          donationConfigurationId: input.donationConfigurationId,
        }
      : {}),
    ...(input.kind === "credits"
      ? { creditItemCode: input.creditItemCode }
      : {}),
    ...(input.kind === "pdf" ? { articleCount: input.articleIds.length } : {}),
    ...(input.kind === "upsell"
      ? { subscriptionId: input.subscriptionId }
      : {}),
  });
}

async function mapCheckoutError(
  error: unknown,
  input: CheckoutSessionRequest,
  t: CheckoutTranslator,
): Promise<CheckoutSessionFailure> {
  if (error instanceof recurlyErrors.NotFoundError) {
    return notFoundFailure(t);
  }

  const mapped = await mapRecurlyError(error);
  if (mapped.code === "NOT_FOUND") {
    return {
      ok: false,
      code: "NOT_FOUND",
      message: mapped.message,
    };
  }

  if (mapped.code === "VALIDATION_ERROR") {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: mapped.message,
      details: mapped.details,
    };
  }

  logCheckoutSessionError(error, input);
  return {
    ok: false,
    code: "INTERNAL",
    message: t("errors.internal"),
  };
}

// Best-effort: the pending record only feeds the webhook backstop, so a store
// failure must not block checkout. The synchronous fulfillment path reads the
// bundle from the session claims instead.
async function putPendingPdfBundle(
  claims: Extract<CheckoutSessionClaims, { kind: "pdf" }>,
  clerkUserId: string,
): Promise<void> {
  if (claims.pdfBundleId == null) {
    return;
  }

  try {
    await dbStore.pdfBundles.putPending({
      bundleId: claims.pdfBundleId,
      clerkUserId,
      articleIds: claims.pdfArticleIds,
      recommId: claims.recommId ?? null,
      createdAt: new Date().toISOString(),
    });
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("Pending pdf bundle write failed", {
      bundleId: claims.pdfBundleId,
      clerkUserId,
      error,
    });
  }
}

export async function createCheckoutSession(
  input: CheckoutSessionRequest,
  clerkUserId: string | null,
): Promise<CreateCheckoutSessionResult> {
  const { t } = await getT("checkout", { lng: "en" });

  if (!isRecurlyConfigured()) {
    return {
      ok: false,
      code: "NOT_CONFIGURED",
      message: t("errors.notConfigured"),
    };
  }

  let validation: ValidationResult;
  try {
    validation = await validateCheckoutInput(input, clerkUserId, t);
  } catch (error: unknown) {
    return mapCheckoutError(error, input, t);
  }

  if (validation.status === "invalid") {
    return validation.failure;
  }

  if (input.kind === "upsell") {
    return createUpsellSession(input, clerkUserId);
  }

  const session = await createNormalSession(input, clerkUserId, validation);

  return session;
}

async function createNormalSession(
  input: CheckoutSessionRequest,
  clerkUserId: string | null,
  validation: Extract<ValidationResult, { status: "valid" }>,
): Promise<CreateCheckoutSessionResult> {
  const { t } = await getT("checkout", { lng: "en" });

  const { couponResult, acceptedCouponCode } = validation;

  try {
    const { daisyChainId } = sessionRequestDaisyChainFields(input);
    const recurlyAccountId =
      clerkUserId == null ? null : await getRecurlyAccountId(clerkUserId);
    const isGuestPreview = recurlyAccountId == null;

    const preview = await previewPurchase(
      buildPreviewBody(
        input,
        acceptedCouponCode,
        recurlyAccountId,
        daisyChainId,
        validation.donationConfiguration,
      ),
    );
    const pricing = mapPreviewToPricing(
      preview,
      { omitTax: isGuestPreview },
      couponResult,
    );

    const sessionInput = buildSessionClaimsInput(
      input,
      acceptedCouponCode,
      daisyChainId,
      validation.donationConfiguration,
    );
    const kindClaims =
      sessionInput.kind === "pdf"
        ? { ...sessionInput, pdfBundleId: randomUUID() }
        : sessionInput;
    const claims: CheckoutSessionClaims = {
      ...kindClaims,
      ...getDefaultClaims(),
      totalCents: pricing.totalCents,
    };

    const sessionToken = signCheckoutSession(claims);

    if (claims.kind === "pdf" && clerkUserId != null) {
      await putPendingPdfBundle(claims, clerkUserId);
    }

    // pdf / upsell / donate are single-step or post-checkout promos — no resume.
    if (
      clerkUserId != null &&
      sessionInput.kind !== "pdf" &&
      sessionInput.kind !== "upsell" &&
      sessionInput.kind !== "donate"
    ) {
      await upsertCheckoutResume(clerkUserId, sessionInput);
    }

    return {
      ok: true,
      pricing:
        claims.kind === "plan" && claims.returnUrl != null
          ? { ...pricing, returnUrl: claims.returnUrl }
          : pricing,
      claims,
      sessionToken,
    };
  } catch (error: unknown) {
    return mapCheckoutError(error, input, t);
  }
}

async function createUpsellSession(
  input: Extract<CheckoutSessionRequest, { kind: "upsell" }>,
  clerkUserId: string | null,
): Promise<CreateCheckoutSessionResult> {
  const upsellResult = await createUpsellCheckoutSession(
    { subscriptionId: input.subscriptionId },
    clerkUserId,
  );

  if (!upsellResult.ok) {
    const code =
      upsellResult.code === "NOT_CONFIGURED" ||
      upsellResult.code === "NOT_FOUND" ||
      upsellResult.code === "VALIDATION_ERROR" ||
      upsellResult.code === "FORBIDDEN"
        ? upsellResult.code
        : "INTERNAL";

    return {
      ok: false,
      code,
      message: upsellResult.message,
      details: upsellResult.details,
    };
  }

  const claims: CheckoutSessionClaims = {
    ...upsellResult.claims,
    ...getDefaultClaims(),
    totalCents: upsellResult.pricing.totalCents,
  };

  const sessionToken = signCheckoutSession(claims);

  return { ok: true, pricing: upsellResult.pricing, claims, sessionToken };
}
