import { clerkClient } from "@clerk/nextjs/server";
import { getT, initServerI18next } from "next-i18next/server";
import type { InvoiceCollection } from "recurly";
import { z } from "zod";

import { mintSignInToken } from "@/lib/auth/sign-in-token";
import { completeUpsellCheckout } from "@/lib/checkout/upsell";
import {
  clearGuestCheckoutStamp,
  deleteGuestClerkUser,
  resolveGuestClerkUser,
} from "@/lib/checkout/subscribe-guest";
import { sendSubscribeCheckoutEmails } from "@/lib/checkout/subscribe-emails";
import { subscribeShippingSchema } from "@/lib/checkout/subscribe-shipping-schema";
import { writeLease } from "@/lib/entitlements";
import { applyPdfPurchaseSuccess } from "@/lib/checkout/apply-pdf-purchase";
import { clearCheckoutResume } from "@/lib/checkout/resume";
import {
  isPurchasableCheckoutKind,
  isSubscribeCheckoutKind,
  verifyCheckoutSession,
} from "@/lib/checkout-session";
import type {
  CheckoutSessionClaims,
  PurchasableCheckoutKind,
  SubscribeCheckoutKind,
} from "@/lib/checkout-session";
import { verifyStoredPaymentMethod } from "@/lib/billing/verify-stored-payment";
import { hasExactLiveSubscription } from "@/lib/checkout/plan-eligibility";
import { resolvePurchaseAccountRef } from "@/lib/identity";
import i18nConfig from "@/lib/i18n/config";
import { getMeterStore } from "@/lib/meter-store";
import { packSize } from "@/lib/plans";
import { getRecurlyClient, isRecurlyConfigured } from "@/lib/recurly/client";
import { mapRecurlyError } from "@/lib/recurly/errors";
import { ensureIntroConversionScheduled } from "@/lib/recurly/intro-conversion";
import type { ErrorCode } from "@/lib/recurly/errors";
import {
  buildPurchaseBody,
  buildPurchaseIdempotencyKey,
  createPurchase,
} from "@/lib/recurly/purchase";

export { subscribeShippingSchema } from "@/lib/checkout/subscribe-shipping-schema";
export type { SubscribeShipping } from "@/lib/checkout/subscribe-shipping-schema";

initServerI18next(i18nConfig);

const paymentSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("token"),
    tokenId: z.string().min(1),
  }),
  z.object({
    type: z.literal("stored"),
    billingInfoId: z.string().min(1),
  }),
]);

export const subscribeRequestSchema = z.object({
  payment: paymentSchema.optional(),
  shipping: subscribeShippingSchema.optional(),
  threeDSecureActionResultTokenId: z.string().min(1).optional(),
  email: z
    .string()
    .trim()
    .transform((value) => value.toLowerCase())
    .pipe(z.email())
    .optional(),
});

export type SubscribeRequest = z.infer<typeof subscribeRequestSchema>;

type SubscribePurchaseRequest = SubscribeRequest & {
  payment: NonNullable<SubscribeRequest["payment"]>;
};

export type SubscribeSuccessResponse = {
  kind: SubscribeCheckoutKind;
  subscriptionId?: string;
  planCode?: string;
  daisyChainId?: string;
  invoiceNumber: string;
  accountCreated: boolean;
  signInToken?: string;
  creditsGranted?: number;
  bundleId?: string;
};

// The auto sign-in ticket is minted and consumed in the same request/response
// round trip, so it only needs to survive normal network latency — unlike the
// emailed password-setup link, there is no user think-time to accommodate.
const CHECKOUT_AUTO_SIGN_IN_TOKEN_EXPIRES_IN_SECONDS = 60;

type SubscribeFailureCode = ErrorCode | "NOT_CONFIGURED";

export type SubscribeResult =
  | { ok: true; response: SubscribeSuccessResponse }
  | {
      ok: false;
      code: SubscribeFailureCode;
      message: string;
      httpStatus: number;
      details?: Record<string, unknown>;
    };

type SubscribeCheckoutClaims = Extract<
  CheckoutSessionClaims,
  { kind: SubscribeCheckoutKind }
>;

function isSubscribeCheckoutClaims(
  claims: CheckoutSessionClaims | null,
): claims is SubscribeCheckoutClaims {
  return claims != null && isSubscribeCheckoutKind(claims.kind);
}

async function resolveActorEmail(
  clerkUserId: string,
  requestEmail: string | undefined,
): Promise<string | null> {
  if (requestEmail != null) {
    return requestEmail;
  }

  const client = await clerkClient();
  const user = await client.users.getUser(clerkUserId);
  return user.primaryEmailAddress?.emailAddress ?? null;
}

async function hasConflictingSubscription(
  clerkUserId: string,
  planCode: string,
): Promise<boolean> {
  return hasExactLiveSubscription(clerkUserId, planCode);
}

function extractPurchaseIds(purchase: InvoiceCollection): {
  invoiceNumber: string;
  invoiceId: string | null;
  subscriptionId: string | null;
  invoiceClosedAt: Date | null;
} {
  const invoiceNumber = purchase.chargeInvoice?.number;
  if (invoiceNumber == null) {
    throw new Error("Recurly purchase returned no invoice number.");
  }

  return {
    invoiceNumber,
    invoiceId: purchase.chargeInvoice?.id ?? null,
    subscriptionId: purchase.chargeInvoice?.subscriptionIds?.[0] ?? null,
    invoiceClosedAt: purchase.chargeInvoice?.closedAt ?? null,
  };
}

type ResolvedSubscribeActor =
  | {
      ok: true;
      clerkUserId: string;
      accountCreated: boolean;
      guestEmail?: string;
    }
  | {
      ok: false;
      code: SubscribeFailureCode;
      message: string;
      httpStatus: number;
    };

async function resolveSubscribeActor(
  input: SubscribePurchaseRequest,
  authenticatedUserId: string | null,
  sid: string,
  t: (key: string) => string,
): Promise<ResolvedSubscribeActor> {
  if (authenticatedUserId != null) {
    if (input.payment.type === "stored") {
      const ownsPaymentMethod = await verifyStoredPaymentMethod(
        authenticatedUserId,
        input.payment.billingInfoId,
      );
      if (!ownsPaymentMethod) {
        return {
          ok: false,
          code: "FORBIDDEN",
          message: t("errors.foreignBillingInfo"),
          httpStatus: 403,
        };
      }
    }

    return {
      ok: true,
      clerkUserId: authenticatedUserId,
      accountCreated: false,
    };
  }

  if (input.email == null) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: t("errors.guestEmailRequired"),
      httpStatus: 400,
    };
  }

  if (input.payment.type === "stored") {
    return {
      ok: false,
      code: "FORBIDDEN",
      message: t("errors.storedPaymentRequiresAuth"),
      httpStatus: 403,
    };
  }

  const guestUserId = await resolveGuestClerkUser(input.email, sid);
  if (guestUserId == null) {
    return {
      ok: false,
      code: "EMAIL_EXISTS",
      message: t("errors.emailExists"),
      httpStatus: 409,
    };
  }

  return {
    ok: true,
    clerkUserId: guestUserId,
    accountCreated: true,
    guestEmail: input.email,
  };
}

async function applyPlanPurchaseSuccess(
  clerkUserId: string,
  subscriptionId: string | null,
): Promise<void> {
  try {
    await writeLease(clerkUserId);
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("writeLease failed after successful purchase", {
      clerkUserId,
      error,
    });
  }

  if (subscriptionId == null) {
    return;
  }

  // The card has been charged; the webhook and reconciliation cron backstop a
  // failure here, so it must not fail the checkout response.
  try {
    const subscription =
      await getRecurlyClient().getSubscription(subscriptionId);
    await ensureIntroConversionScheduled(subscription);
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("Intro conversion scheduling failed after purchase", {
      clerkUserId,
      subscriptionId,
      error,
    });
  }
}

async function applyCreditsPurchaseSuccess(
  clerkUserId: string,
  creditItemCode: string,
  invoiceId: string | null,
): Promise<number> {
  const creditPackSize = packSize(creditItemCode);
  if (creditPackSize == null) {
    throw new Error(
      `Unable to derive credit pack size from item code ${creditItemCode}.`,
    );
  }

  if (invoiceId != null) {
    try {
      await getMeterStore().grantCredits(
        clerkUserId,
        creditPackSize,
        `${invoiceId}:${creditItemCode}`,
      );
    } catch (error: unknown) {
      // eslint-disable-next-line no-console
      console.error("grantCredits failed after successful purchase", {
        clerkUserId,
        invoiceId,
        error,
      });
    }
  }

  return creditPackSize;
}

function mapSubscribePurchaseError(
  error: unknown,
  context: {
    sid: string;
    kind: CheckoutSessionClaims["kind"];
    clerkUserId: string;
  },
  t: (key: string) => string,
): Promise<SubscribeFailure> {
  return mapRecurlyError(error).then((mapped) => {
    if (mapped.code !== "INTERNAL") {
      return {
        ok: false,
        code: mapped.code,
        message: mapped.message,
        httpStatus: mapped.httpStatus,
        details: mapped.details,
      };
    }

    // eslint-disable-next-line no-console
    console.error("Checkout subscribe failed", {
      sid: context.sid,
      kind: context.kind,
      clerkUserId: context.clerkUserId,
      error,
    });

    return {
      ok: false,
      code: "INTERNAL",
      message: t("errors.internal"),
      httpStatus: 500,
    };
  });
}
type PurchasableSubscribeClaims = Extract<
  CheckoutSessionClaims,
  { kind: PurchasableCheckoutKind }
>;

async function finalizeSuccessfulPurchase(input: {
  claims: PurchasableSubscribeClaims;
  clerkUserId: string;
  actorEmail: string;
  authenticatedUserId: string | null;
  accountCreated: boolean;
  guestEmail?: string;
  purchase: InvoiceCollection;
}): Promise<SubscribeSuccessResponse> {
  const { claims, clerkUserId, purchase } = input;
  const { invoiceNumber, invoiceId, subscriptionId, invoiceClosedAt } =
    extractPurchaseIds(purchase);

  let creditsGranted: number | undefined;
  let bundleId: string | undefined;
  switch (claims.kind) {
    case "plan": {
      await applyPlanPurchaseSuccess(clerkUserId, subscriptionId);
      break;
    }
    case "pdf": {
      bundleId = await applyPdfPurchaseSuccess({
        clerkUserId,
        claims,
        invoiceId,
        invoiceClosedAt,
        actorEmail: input.actorEmail,
      });
      break;
    }
    case "credits": {
      creditsGranted = await applyCreditsPurchaseSuccess(
        clerkUserId,
        claims.creditItemCode,
        invoiceId,
      );
      break;
    }
  }

  await sendSubscribeCheckoutEmails({
    claims,
    clerkUserId,
    actorEmail: input.actorEmail,
    guestEmail: input.guestEmail,
    invoiceNumber,
    subscriptionId,
    creditsGranted,
  });

  if (input.accountCreated) {
    await clearGuestCheckoutStamp(clerkUserId);
  }

  if (input.authenticatedUserId != null) {
    try {
      await clearCheckoutResume(input.authenticatedUserId);
    } catch (error: unknown) {
      // eslint-disable-next-line no-console
      console.error("clearCheckoutResume failed after successful purchase", {
        clerkUserId: input.authenticatedUserId,
        error,
      });
    }
  }

  const signInToken = input.accountCreated
    ? await mintGuestAutoSignInToken(clerkUserId)
    : undefined;

  return {
    kind: claims.kind,
    ...(claims.kind === "plan" && subscriptionId != null
      ? {
          subscriptionId,
          planCode: claims.planCode,
        }
      : {}),
    ...(claims.daisyChainId == null
      ? {}
      : { daisyChainId: claims.daisyChainId }),
    invoiceNumber,
    accountCreated: input.accountCreated,
    ...(signInToken == null ? {} : { signInToken }),
    ...(creditsGranted == null ? {} : { creditsGranted }),
    ...(bundleId == null ? {} : { bundleId }),
  };
}

async function mintGuestAutoSignInToken(
  clerkUserId: string,
): Promise<string | undefined> {
  try {
    return await mintSignInToken(
      clerkUserId,
      CHECKOUT_AUTO_SIGN_IN_TOKEN_EXPIRES_IN_SECONDS,
    );
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("mintSignInToken failed after successful guest purchase", {
      clerkUserId,
      error,
    });
    return undefined;
  }
}

function claimsFromToken(
  sessionToken: string | null,
): CheckoutSessionClaims | null {
  return sessionToken == null ? null : verifyCheckoutSession(sessionToken);
}

export async function subscribeCheckout(
  input: SubscribeRequest,
  authenticatedUserId: string | null,
  sessionToken: string | null,
): Promise<SubscribeResult> {
  const { t } = await getT("checkout", { lng: "en" });

  if (!isRecurlyConfigured()) {
    return {
      ok: false,
      code: "NOT_CONFIGURED",
      message: t("errors.notConfigured"),
      httpStatus: 503,
    };
  }

  const claims = claimsFromToken(sessionToken);
  if (!isSubscribeCheckoutClaims(claims)) {
    return {
      ok: false,
      code: "SESSION_INVALID",
      message: t("errors.sessionInvalid"),
      httpStatus: 401,
    };
  }

  if (claims.kind === "upsell") {
    const result = await completeUpsellCheckout(claims, authenticatedUserId);
    return result.ok ? { ok: true, response: result.response } : result;
  }

  if (!isPurchasableCheckoutKind(claims.kind)) {
    return {
      ok: false,
      code: "SESSION_INVALID",
      message: t("errors.sessionInvalid"),
      httpStatus: 401,
    };
  }

  return subscribePurchasableCheckout(claims, input, authenticatedUserId, t);
}

async function subscribePurchasableCheckout(
  claims: PurchasableSubscribeClaims,
  input: SubscribeRequest,
  authenticatedUserId: string | null,
  t: (key: string) => string,
): Promise<SubscribeResult> {
  if (input.payment == null) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: t("errors.validationFailed"),
      httpStatus: 400,
    };
  }

  const purchaseClaims = claims;
  const purchaseInput: SubscribePurchaseRequest = {
    ...input,
    payment: input.payment,
  };

  // The pdf kind is one-click only: no guest path, no newly entered card.
  if (
    purchaseClaims.kind === "pdf" &&
    (authenticatedUserId == null || purchaseInput.payment.type !== "stored")
  ) {
    return {
      ok: false,
      code: "FORBIDDEN",
      message: t("errors.pdfBundleRequiresStoredPayment"),
      httpStatus: 403,
    };
  }

  const actor = await resolveSubscribeActor(
    purchaseInput,
    authenticatedUserId,
    claims.sid,
    t,
  );
  if (!actor.ok) {
    return actor;
  }

  const errorContext = {
    sid: purchaseClaims.sid,
    kind: purchaseClaims.kind,
    clerkUserId: actor.clerkUserId,
  };

  let charge: ChargeOutcome;
  try {
    charge = await chargeSubscribePurchase(
      purchaseClaims,
      purchaseInput,
      actor,
      t,
    );
  } catch (error: unknown) {
    charge = await mapSubscribePurchaseError(error, errorContext, t);
  }

  if (!charge.ok) {
    if (shouldRollBackGuestUser(actor, charge)) {
      await deleteGuestClerkUser(actor.clerkUserId);
    }
    return charge;
  }

  // The card has been charged; never roll back the account past this point.
  try {
    const response = await finalizeSuccessfulPurchase({
      claims: purchaseClaims,
      clerkUserId: actor.clerkUserId,
      actorEmail: charge.actorEmail,
      authenticatedUserId,
      accountCreated: actor.accountCreated,
      guestEmail: actor.guestEmail,
      purchase: charge.purchase,
    });
    return { ok: true, response };
  } catch (error: unknown) {
    return mapSubscribePurchaseError(error, errorContext, t);
  }
}

type SubscribeFailure = Extract<SubscribeResult, { ok: false }>;

type ChargeOutcome =
  | SubscribeFailure
  // actorEmail rides along for pdf fulfillment's download email.
  | { ok: true; purchase: InvoiceCollection; actorEmail: string };

// 3DS-required pauses the flow mid-purchase; the guest must survive for the retry.
function shouldRollBackGuestUser(
  actor: Extract<ResolvedSubscribeActor, { ok: true }>,
  failure: SubscribeFailure,
): boolean {
  return actor.accountCreated && failure.code !== "THREE_D_SECURE_REQUIRED";
}

async function chargeSubscribePurchase(
  claims: PurchasableSubscribeClaims,
  input: SubscribePurchaseRequest,
  actor: Extract<ResolvedSubscribeActor, { ok: true }>,
  t: (key: string) => string,
): Promise<ChargeOutcome> {
  const { clerkUserId, guestEmail } = actor;

  if (
    claims.kind === "plan" &&
    (await hasConflictingSubscription(clerkUserId, claims.planCode))
  ) {
    return {
      ok: false,
      code: "ALREADY_SUBSCRIBED",
      message: t("errors.alreadySubscribed"),
      httpStatus: 409,
    };
  }

  const actorEmail = await resolveActorEmail(
    clerkUserId,
    guestEmail ?? input.email,
  );
  if (actorEmail == null) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: t("errors.guestEmailRequired"),
      httpStatus: 400,
    };
  }

  const account = await resolvePurchaseAccountRef(clerkUserId, actorEmail);

  try {
    const purchase = await createPurchase(
      buildPurchaseBody({
        claims,
        account,
        payment: input.payment,
        shipping: input.shipping,
        threeDSecureActionResultTokenId: input.threeDSecureActionResultTokenId,
      }),
      {
        idempotencyKey: buildPurchaseIdempotencyKey(
          claims.idk,
          input.threeDSecureActionResultTokenId,
        ),
      },
    );

    return { ok: true, purchase, actorEmail };
  } catch (error: unknown) {
    return mapSubscribePurchaseError(
      error,
      { sid: claims.sid, kind: claims.kind, clerkUserId },
      t,
    );
  }
}
