import { clerkClient } from "@clerk/nextjs/server";
import { getT } from "next-i18next/server";
import type { InvoiceCollection } from "recurly";
import { z } from "zod";

import { verifyStoredPaymentMethod } from "@/lib/billing/verify-stored-payment";
import { resolveGuestClerkUser } from "@/lib/checkout/subscribe-guest";
import { clearCheckoutResume } from "@/lib/checkout/resume";
import { verifyCheckoutSession } from "@/lib/checkout-session";
import type { CheckoutSessionClaims } from "@/lib/checkout-session";
import { isBookEligibleDonation } from "@/lib/donate/constants";
import { resolvePurchaseAccountRef } from "@/lib/identity";
import { isRecurlyConfigured } from "@/lib/recurly/client";
import { mapRecurlyError } from "@/lib/recurly/errors";
import type { ErrorCode } from "@/lib/recurly/errors";
import {
  buildPurchaseBody,
  buildPurchaseIdempotencyKey,
  createPurchase,
} from "@/lib/recurly/purchase";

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

export const donatePurchaseRequestSchema = z.object({
  donationConfigurationId: z.string().min(1).max(128),
  payment: paymentSchema,
  threeDSecureActionResultTokenId: z.string().min(1).optional(),
  email: z
    .string()
    .trim()
    .transform((value) => value.toLowerCase())
    .pipe(z.email())
    .optional(),
});

export type DonatePurchaseRequest = z.infer<typeof donatePurchaseRequestSchema>;

export type DonatePurchaseSuccessResponse = {
  invoiceId: string;
  invoiceNumber: string;
  amountCents: number;
  bookEligible: boolean;
};

type DonatePurchaseFailureCode = ErrorCode | "NOT_CONFIGURED";

export type DonatePurchaseResult =
  | { ok: true; response: DonatePurchaseSuccessResponse }
  | {
      ok: false;
      code: DonatePurchaseFailureCode;
      message: string;
      httpStatus: number;
      details?: Record<string, unknown>;
    };

type DonateCheckoutClaims = Extract<CheckoutSessionClaims, { kind: "donate" }>;

function isDonateCheckoutClaims(
  claims: CheckoutSessionClaims | null,
): claims is DonateCheckoutClaims {
  return (
    claims?.kind === "donate" &&
    claims.donationConfigurationId.length > 0 &&
    claims.donationItemCode.length > 0 &&
    Number.isInteger(claims.amountCents) &&
    claims.amountCents > 0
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

type ResolvedDonor =
  | { ok: true; clerkUserId: string; guestEmail?: string }
  | {
      ok: false;
      code: DonatePurchaseFailureCode;
      message: string;
      httpStatus: number;
    };

async function resolveDonor(
  input: DonatePurchaseRequest,
  authenticatedUserId: string | null,
  sid: string,
  t: (key: string) => string,
): Promise<ResolvedDonor> {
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
    guestEmail: input.email,
  };
}

function extractDonationInvoice(purchase: InvoiceCollection): {
  invoiceId: string;
  invoiceNumber: string;
} {
  const invoiceId = purchase.chargeInvoice?.id;
  const invoiceNumber = purchase.chargeInvoice?.number;

  if (invoiceId == null || invoiceNumber == null) {
    throw new Error("Recurly donation purchase returned no invoice.");
  }

  return { invoiceId, invoiceNumber };
}

async function mapDonatePurchaseError(
  error: unknown,
  context: { sid: string; clerkUserId: string },
  t: (key: string) => string,
): Promise<DonatePurchaseResult> {
  const mapped = await mapRecurlyError(error);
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
  console.error("Donation purchase failed", {
    sid: context.sid,
    clerkUserId: context.clerkUserId,
    error,
  });

  return {
    ok: false,
    code: "INTERNAL",
    message: t("errors.internal"),
    httpStatus: 500,
  };
}

export async function purchaseDonation(
  input: DonatePurchaseRequest,
  authenticatedUserId: string | null,
  sessionToken: string | null,
): Promise<DonatePurchaseResult> {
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
  if (!isDonateCheckoutClaims(claims)) {
    return {
      ok: false,
      code: "SESSION_INVALID",
      message: t("errors.sessionInvalid"),
      httpStatus: 401,
    };
  }

  if (input.donationConfigurationId !== claims.donationConfigurationId) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: t("errors.validationFailed"),
      httpStatus: 400,
    };
  }

  const donor = await resolveDonor(input, authenticatedUserId, claims.sid, t);
  if (!donor.ok) {
    return donor;
  }

  const actorEmail = await resolveActorEmail(
    donor.clerkUserId,
    donor.guestEmail ?? input.email,
  );
  if (actorEmail == null) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: t("errors.guestEmailRequired"),
      httpStatus: 400,
    };
  }

  const account = await resolvePurchaseAccountRef(
    donor.clerkUserId,
    actorEmail,
  );

  try {
    const purchase = await createPurchase(
      buildPurchaseBody({
        claims,
        account,
        payment: input.payment,
        threeDSecureActionResultTokenId: input.threeDSecureActionResultTokenId,
      }),
      {
        idempotencyKey: buildPurchaseIdempotencyKey(
          claims.idk,
          input.threeDSecureActionResultTokenId,
        ),
      },
    );

    const { invoiceId, invoiceNumber } = extractDonationInvoice(purchase);

    if (authenticatedUserId != null) {
      try {
        await clearCheckoutResume(authenticatedUserId);
      } catch (error: unknown) {
        // eslint-disable-next-line no-console
        console.error(
          "clearCheckoutResume failed after successful donation purchase",
          {
            clerkUserId: authenticatedUserId,
            error,
          },
        );
      }
    }

    return {
      ok: true,
      response: {
        invoiceId,
        invoiceNumber,
        amountCents: claims.amountCents,
        bookEligible: isBookEligibleDonation(
          claims.amountCents,
          claims.thresholdCents,
        ),
      },
    };
  } catch (error: unknown) {
    return mapDonatePurchaseError(
      error,
      { sid: claims.sid, clerkUserId: donor.clerkUserId },
      t,
    );
  }
}
