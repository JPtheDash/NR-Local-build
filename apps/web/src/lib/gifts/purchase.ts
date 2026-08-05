import { clerkClient } from "@clerk/nextjs/server";
import { isClerkAPIResponseError } from "@clerk/nextjs/errors";
import { getT } from "next-i18next/server";
import type { InvoiceCollection } from "recurly";
import { z } from "zod";

import { verifyStoredPaymentMethod } from "@/lib/billing/verify-stored-payment";
import { lookupEmailExists } from "@/lib/checkout/lookup-email";
import { clearCheckoutResume } from "@/lib/checkout/resume";
import { verifyCheckoutSession } from "@/lib/checkout-session";
import type { CheckoutSessionClaims } from "@/lib/checkout-session";
import {
  sendGiftDeliveryEmail,
  sendGiftPurchaseConfirmationEmail,
} from "@/lib/email";
import { writeLease } from "@/lib/entitlements";
import { getRecurlyAccountId, resolvePurchaseAccountRef } from "@/lib/identity";
import { isRecurlyConfigured } from "@/lib/recurly/client";
import { mapRecurlyError } from "@/lib/recurly/errors";
import type { ErrorCode } from "@/lib/recurly/errors";
import { buildPurchaseBody, createPurchase } from "@/lib/recurly/purchase";
import { createWelcomeSignInUrl } from "@/lib/welcome/sign-in-token";
import { buildWelcomePageUrl } from "@/lib/welcome/url";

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

export const giftPurchaseRequestSchema = z.object({
  payment: paymentSchema,
  threeDSecureActionResultTokenId: z.string().min(1).optional(),
  email: z
    .string()
    .trim()
    .transform((value) => value.toLowerCase())
    .pipe(z.email())
    .optional(),
  recipient: z.object({
    email: z
      .string()
      .trim()
      .transform((value) => value.toLowerCase())
      .pipe(z.email()),
    name: z.string().trim().min(1).optional(),
  }),
  message: z.string().max(255).optional(),
  deliverAt: z.iso.datetime().optional(),
});

export type GiftPurchaseRequest = z.infer<typeof giftPurchaseRequestSchema>;

export type GiftPurchaseSuccessResponse = {
  giftId: string;
  recipientEmail: string;
  deliverAt: string;
  subscriptionId: string;
  daisyChainId?: string;
  planCode?: string;
};

type GiftPurchaseFailureCode = ErrorCode | "NOT_CONFIGURED";

export type GiftPurchaseResult =
  | { ok: true; response: GiftPurchaseSuccessResponse }
  | {
      ok: false;
      code: GiftPurchaseFailureCode;
      message: string;
      httpStatus: number;
      details?: Record<string, unknown>;
    };

type GiftCheckoutClaims = Extract<CheckoutSessionClaims, { kind: "gift" }>;

function isGiftCheckoutClaims(
  claims: CheckoutSessionClaims | null,
): claims is GiftCheckoutClaims {
  return (
    claims?.kind === "gift" &&
    claims.giftPlanCode != null &&
    claims.giftPlanCode.length > 0
  );
}

function resolveDeliverAt(deliverAt?: string): string {
  if (deliverAt != null) {
    return new Date(deliverAt).toISOString();
  }
  return new Date().toISOString();
}

function splitRecipientName(name: string | undefined): {
  firstName?: string;
  lastName?: string;
} {
  if (name == null) {
    return {};
  }

  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) {
    return {};
  }

  const [firstName, ...rest] = parts;
  const lastName = rest.join(" ");
  return {
    firstName,
    ...(lastName.length > 0 ? { lastName } : {}),
  };
}

function isClerkDuplicateEmailError(error: unknown): boolean {
  if (!isClerkAPIResponseError(error)) {
    return false;
  }

  return error.errors.some(
    (entry) =>
      entry.code === "form_identifier_exists" ||
      entry.code === "identifier_already_exists",
  );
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

async function createGuestGifterClerkUser(
  email: string,
): Promise<string | null> {
  const exists = await lookupEmailExists(email);
  if (exists) {
    return null;
  }

  const client = await clerkClient();

  try {
    const user = await client.users.createUser({
      emailAddress: [email],
      firstName: email,
      lastName: email,
      skipPasswordRequirement: true,
    });
    return user.id;
  } catch (error: unknown) {
    if (isClerkDuplicateEmailError(error)) {
      return null;
    }
    throw error;
  }
}

async function resolveOrCreateRecipient(
  email: string,
  name?: string,
): Promise<string> {
  const client = await clerkClient();
  const { data: users } = await client.users.getUserList({
    emailAddress: [email],
  });

  if (users.length > 0) {
    return users[0].id;
  }

  const user = await client.users.createUser({
    emailAddress: [email],
    skipPasswordRequirement: true,
    ...splitRecipientName(name),
  });
  return user.id;
}

function extractPurchaseIds(purchase: InvoiceCollection): {
  invoiceId: string | null;
  subscriptionId: string | null;
} {
  return {
    invoiceId: purchase.chargeInvoice?.id ?? null,
    subscriptionId: purchase.chargeInvoice?.subscriptionIds?.[0] ?? null,
  };
}

async function sendRecipientGiftEmail(input: {
  recipientClerkUserId: string;
  recipientEmail: string;
  message?: string;
  deliverAt: string;
  deduplicateId: string;
}): Promise<void> {
  try {
    const isScheduledForFuture =
      new Date(input.deliverAt).getTime() > Date.now();
    const welcomeUrl = isScheduledForFuture
      ? buildWelcomePageUrl()
      : await createWelcomeSignInUrl(input.recipientClerkUserId);
    await sendGiftDeliveryEmail({
      recipientEmail: input.recipientEmail,
      recipientClerkUserId: input.recipientClerkUserId,
      welcomeUrl,
      message: input.message,
      deliverAt: input.deliverAt,
      deduplicateId: `${input.deduplicateId}:gift_delivery`,
      includesSignInLink: !isScheduledForFuture,
    });
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("Gift delivery email send failed", {
      recipientClerkUserId: input.recipientClerkUserId,
      recipientEmail: input.recipientEmail,
      error,
    });
  }
}

type ResolvedGiftGifter =
  | { ok: true; clerkUserId: string; guestEmail?: string }
  | {
      ok: false;
      code: GiftPurchaseFailureCode;
      message: string;
      httpStatus: number;
    };

async function resolveGiftGifter(
  input: GiftPurchaseRequest,
  authenticatedUserId: string | null,
  t: (key: string) => string,
): Promise<ResolvedGiftGifter> {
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

    return { ok: true, clerkUserId: authenticatedUserId };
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

  const createdUserId = await createGuestGifterClerkUser(input.email);
  if (createdUserId == null) {
    return {
      ok: false,
      code: "EMAIL_EXISTS",
      message: t("errors.emailExists"),
      httpStatus: 409,
    };
  }

  return {
    ok: true,
    clerkUserId: createdUserId,
    guestEmail: input.email,
  };
}

function mapGiftPurchaseError(
  error: unknown,
  context: {
    sid: string;
    recipientClerkUserId: string;
  },
  t: (key: string) => string,
): Promise<GiftPurchaseResult> {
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
    console.error("Gift purchase failed", {
      sid: context.sid,
      recipientClerkUserId: context.recipientClerkUserId,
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

async function finalizeSuccessfulGiftPurchase(input: {
  authenticatedUserId: string | null;
  gifterClerkUserId: string;
  gifterEmail: string;
  recipientClerkUserId: string;
  recipientEmail: string;
  message?: string;
  deliverAt: string;
  deduplicateId: string;
  purchase: InvoiceCollection;
  daisyChainId?: string;
  planCode?: string;
}): Promise<GiftPurchaseSuccessResponse> {
  const { invoiceId, subscriptionId } = extractPurchaseIds(input.purchase);
  if (subscriptionId == null) {
    throw new Error("Recurly gift purchase returned no subscription id.");
  }

  try {
    await writeLease(input.recipientClerkUserId);
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("writeLease failed after successful gift purchase", {
      recipientClerkUserId: input.recipientClerkUserId,
      error,
    });
  }

  await sendGiftPurchaseConfirmationEmail({
    gifterEmail: input.gifterEmail,
    gifterClerkUserId: input.gifterClerkUserId,
    recipientEmail: input.recipientEmail,
    subscriptionId,
    deduplicateId: `${input.deduplicateId}:gift_purchase_confirmation`,
  });

  void sendRecipientGiftEmail({
    recipientClerkUserId: input.recipientClerkUserId,
    recipientEmail: input.recipientEmail,
    message: input.message,
    deliverAt: input.deliverAt,
    deduplicateId: input.deduplicateId,
  });

  if (input.authenticatedUserId != null) {
    try {
      await clearCheckoutResume(input.authenticatedUserId);
    } catch (error: unknown) {
      // eslint-disable-next-line no-console
      console.error(
        "clearCheckoutResume failed after successful gift purchase",
        {
          clerkUserId: input.authenticatedUserId,
          error,
        },
      );
    }
  }

  return {
    giftId: invoiceId ?? subscriptionId,
    recipientEmail: input.recipientEmail,
    deliverAt: input.deliverAt,
    subscriptionId,
    ...(input.daisyChainId == null ? {} : { daisyChainId: input.daisyChainId }),
    ...(input.planCode == null ? {} : { planCode: input.planCode }),
  };
}

export async function purchaseGift(
  input: GiftPurchaseRequest,
  authenticatedUserId: string | null,
  sessionToken: string | null,
): Promise<GiftPurchaseResult> {
  const { t } = await getT("checkout", { lng: "en" });

  if (!isRecurlyConfigured()) {
    return {
      ok: false,
      code: "NOT_CONFIGURED",
      message: t("errors.notConfigured"),
      httpStatus: 503,
    };
  }

  const claims =
    sessionToken == null ? null : verifyCheckoutSession(sessionToken);
  if (!isGiftCheckoutClaims(claims)) {
    return {
      ok: false,
      code: "SESSION_INVALID",
      message: t("errors.sessionInvalid"),
      httpStatus: 401,
    };
  }

  const gifter = await resolveGiftGifter(input, authenticatedUserId, t);
  if (!gifter.ok) {
    return gifter;
  }

  const deliverAt = resolveDeliverAt(input.deliverAt);
  const recipientClerkUserId = await resolveOrCreateRecipient(
    input.recipient.email,
    input.recipient.name,
  );
  const recipientAccount = await resolvePurchaseAccountRef(
    recipientClerkUserId,
    input.recipient.email,
  );

  const gifterEmail = await resolveActorEmail(
    gifter.clerkUserId,
    gifter.guestEmail ?? input.email,
  );
  if (gifterEmail == null) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: t("errors.guestEmailRequired"),
      httpStatus: 400,
    };
  }

  if (input.payment.type === "stored") {
    await getRecurlyAccountId(gifter.clerkUserId);
  }

  try {
    const purchase = await createPurchase(
      buildPurchaseBody({
        claims,
        account: recipientAccount,
        payment: input.payment,
        threeDSecureActionResultTokenId: input.threeDSecureActionResultTokenId,
      }),
      { idempotencyKey: claims.idk },
    );

    const response = await finalizeSuccessfulGiftPurchase({
      authenticatedUserId,
      gifterClerkUserId: gifter.clerkUserId,
      gifterEmail,
      recipientClerkUserId,
      recipientEmail: input.recipient.email,
      message: input.message,
      deliverAt,
      deduplicateId: claims.idk,
      purchase,
      daisyChainId: claims.daisyChainId,
      planCode: claims.giftPlanCode,
    });

    return { ok: true, response };
  } catch (error: unknown) {
    return mapGiftPurchaseError(
      error,
      { sid: claims.sid, recipientClerkUserId },
      t,
    );
  }
}
