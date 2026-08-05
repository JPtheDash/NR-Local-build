import type { PurchaseCreate } from "recurly";

import type { CheckoutSessionKindClaims } from "@/lib/checkout-session";
import type { CheckoutSessionRequest } from "@/lib/checkout/session-schemas";
import type { DonationConfiguration } from "@/lib/donate/configuration";
import { buildDonateSessionClaims } from "@/lib/donate/session";
import { PDF_BUNDLE_ITEM_CODE } from "@/lib/pdf-bundle/constants";
import { buildPreviewPurchaseBody } from "@/lib/recurly/purchase";

export type SessionClaimsInput = CheckoutSessionKindClaims & {
  ref?: string;
  daisyChainId?: string;
};

function requestDaisyChainId(
  input: CheckoutSessionRequest,
): string | undefined {
  return input.kind === "upsell" ? undefined : input.daisyChainId;
}

function requestRef(input: CheckoutSessionRequest): string | undefined {
  return input.kind === "upsell" ? undefined : input.ref;
}

export function sessionRequestDaisyChainFields(input: CheckoutSessionRequest): {
  daisyChainId: string | undefined;
  ref: string | undefined;
} {
  return {
    daisyChainId: requestDaisyChainId(input),
    ref: requestRef(input),
  };
}

function withSessionMeta<T extends CheckoutSessionKindClaims>(
  claims: T,
  ref: string | undefined,
  daisyChainId: string | undefined,
): SessionClaimsInput {
  return {
    ...claims,
    ...(ref == null ? {} : { ref }),
    ...(daisyChainId == null ? {} : { daisyChainId }),
  };
}

export function buildSessionClaimsInput(
  input: CheckoutSessionRequest,
  acceptedCouponCode: string | undefined,
  daisyChainId: string | undefined,
  donationConfiguration?: DonationConfiguration,
): SessionClaimsInput {
  const ref = requestRef(input);

  if (input.kind === "plan") {
    return withSessionMeta(
      {
        kind: input.kind,
        planCode: input.planCode,
        addonCodes: input.addonCodes,
        ...(acceptedCouponCode == null
          ? {}
          : { couponCode: acceptedCouponCode }),
        ...(input.returnUrl == null ? {} : { returnUrl: input.returnUrl }),
      },
      ref,
      daisyChainId,
    );
  }

  if (input.kind === "gift") {
    return withSessionMeta(
      { kind: input.kind, giftPlanCode: input.giftPlanCode },
      ref,
      daisyChainId,
    );
  }

  if (input.kind === "pdf") {
    return withSessionMeta(
      {
        kind: input.kind,
        pdfItemCode: PDF_BUNDLE_ITEM_CODE,
        pdfArticleIds: input.articleIds,
        ...(input.recommId == null ? {} : { recommId: input.recommId }),
      },
      ref,
      daisyChainId,
    );
  }

  if (input.kind === "donate") {
    if (donationConfiguration == null) {
      throw new Error(
        "Donation configuration is required to build donate session claims.",
      );
    }
    return withSessionMeta(
      buildDonateSessionClaims(input, donationConfiguration),
      ref,
      daisyChainId,
    );
  }

  if (input.kind === "upsell") {
    throw new Error(
      "Upsell sessions are created via createUpsellCheckoutSession.",
    );
  }

  return withSessionMeta(
    { kind: input.kind, creditItemCode: input.creditItemCode },
    ref,
    daisyChainId,
  );
}

export function buildPreviewBody(
  input: CheckoutSessionRequest,
  acceptedCouponCode: string | undefined,
  recurlyAccountId: string | null,
  daisyChainId: string | undefined,
  donationConfiguration?: DonationConfiguration,
): PurchaseCreate {
  const claimsInput = buildSessionClaimsInput(
    input,
    acceptedCouponCode,
    daisyChainId,
    donationConfiguration,
  );
  const previewInput = {
    claims: {
      ...claimsInput,
      currency: "USD" as const,
      totalCents: 0,
      sid: "",
      typ: "checkout" as const,
      idk: "",
      iat: 0,
      exp: 0,
    },
    ...(recurlyAccountId == null
      ? {}
      : {
          account: {
            type: "existing_account" as const,
            existingAccountId: recurlyAccountId,
          },
        }),
  };

  return buildPreviewPurchaseBody(previewInput);
}
