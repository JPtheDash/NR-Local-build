import { getT, initServerI18next } from "next-i18next/server";
import { z } from "zod";

import { verifyCheckoutSession } from "@/lib/checkout-session";
import type { CheckoutSessionClaims } from "@/lib/checkout-session";
import { createCheckoutSession } from "@/lib/checkout/create-session";
import type {
  CheckoutSessionRequest,
  CreateCheckoutSessionResult,
} from "@/lib/checkout/create-session";
import i18nConfig from "@/lib/i18n/config";

initServerI18next(i18nConfig);

export const checkoutPreviewRequestSchema = z.object({
  couponCode: z.string().min(1).nullable().optional(),
  addonCodes: z.array(z.string().min(1)).optional(),
});

export type CheckoutPreviewRequest = z.infer<
  typeof checkoutPreviewRequestSchema
>;

export type PreviewCheckoutSessionResult =
  | CreateCheckoutSessionResult
  | {
      ok: false;
      code: "SESSION_INVALID";
      message: string;
    };

type PlanCheckoutSessionRequest = Extract<
  CheckoutSessionRequest,
  { kind: "plan" }
>;

// The per-kind guards re-validate fields the claim types call required: the
// cookie's JWT payload is only cast, so a stale or malformed session could
// still be missing them at runtime.
function planClaimsToSessionRequest(
  claims: Extract<CheckoutSessionClaims, { kind: "plan" }>,
): PlanCheckoutSessionRequest | null {
  if (claims.planCode == null) {
    return null;
  }

  return {
    kind: "plan",
    planCode: claims.planCode,
    ...(claims.addonCodes != null && claims.addonCodes.length > 0
      ? { addonCodes: claims.addonCodes }
      : {}),
    ...(claims.couponCode == null ? {} : { couponCode: claims.couponCode }),
    ...(claims.ref == null ? {} : { ref: claims.ref }),
    ...(claims.daisyChainId == null
      ? {}
      : { daisyChainId: claims.daisyChainId }),
    ...(claims.returnUrl == null ? {} : { returnUrl: claims.returnUrl }),
  };
}

function giftClaimsToSessionRequest(
  claims: Extract<CheckoutSessionClaims, { kind: "gift" }>,
): Extract<CheckoutSessionRequest, { kind: "gift" }> | null {
  if (claims.giftPlanCode == null) {
    return null;
  }

  return {
    kind: "gift",
    giftPlanCode: claims.giftPlanCode,
    ...(claims.ref == null ? {} : { ref: claims.ref }),
    ...(claims.daisyChainId == null
      ? {}
      : { daisyChainId: claims.daisyChainId }),
  };
}

function creditsClaimsToSessionRequest(
  claims: Extract<CheckoutSessionClaims, { kind: "credits" }>,
): Extract<CheckoutSessionRequest, { kind: "credits" }> | null {
  if (claims.creditItemCode == null) {
    return null;
  }

  return {
    kind: "credits",
    creditItemCode: claims.creditItemCode,
    ...(claims.ref == null ? {} : { ref: claims.ref }),
    ...(claims.daisyChainId == null
      ? {}
      : { daisyChainId: claims.daisyChainId }),
  };
}

function pdfClaimsToSessionRequest(
  claims: Extract<CheckoutSessionClaims, { kind: "pdf" }>,
): Extract<CheckoutSessionRequest, { kind: "pdf" }> | null {
  if (claims.pdfArticleIds == null || claims.pdfArticleIds.length === 0) {
    return null;
  }

  return {
    kind: "pdf",
    articleIds: claims.pdfArticleIds,
    ...(claims.recommId == null ? {} : { recommId: claims.recommId }),
    ...(claims.ref == null ? {} : { ref: claims.ref }),
    ...(claims.daisyChainId == null
      ? {}
      : { daisyChainId: claims.daisyChainId }),
  };
}

function upsellClaimsToSessionRequest(
  claims: Extract<CheckoutSessionClaims, { kind: "upsell" }>,
): Extract<CheckoutSessionRequest, { kind: "upsell" }> | null {
  if (claims.subscriptionId == null) {
    return null;
  }

  return {
    kind: "upsell",
    subscriptionId: claims.subscriptionId,
  };
}

function donateClaimsToSessionRequest(
  claims: Extract<CheckoutSessionClaims, { kind: "donate" }>,
): Extract<CheckoutSessionRequest, { kind: "donate" }> | null {
  if (
    claims.donationConfigurationId.length === 0 ||
    !Number.isInteger(claims.amountCents) ||
    claims.amountCents <= 0
  ) {
    return null;
  }

  return {
    kind: "donate",
    amountCents: claims.amountCents,
    donationConfigurationId: claims.donationConfigurationId,
    ...(claims.ref == null ? {} : { ref: claims.ref }),
  };
}

function claimsToSessionRequest(
  claims: CheckoutSessionClaims,
): CheckoutSessionRequest | null {
  switch (claims.kind) {
    case "plan":
      return planClaimsToSessionRequest(claims);
    case "gift":
      return giftClaimsToSessionRequest(claims);
    case "credits":
      return creditsClaimsToSessionRequest(claims);
    case "pdf":
      return pdfClaimsToSessionRequest(claims);
    case "upsell":
      return upsellClaimsToSessionRequest(claims);
    case "donate":
      return donateClaimsToSessionRequest(claims);
  }
}

function resolvePreviewAddonCodes(
  base: PlanCheckoutSessionRequest,
  deltas: CheckoutPreviewRequest,
): string[] | undefined {
  if (deltas.addonCodes !== undefined) {
    return deltas.addonCodes.length > 0 ? deltas.addonCodes : undefined;
  }

  return base.addonCodes;
}

function resolvePreviewCouponCode(
  base: PlanCheckoutSessionRequest,
  deltas: CheckoutPreviewRequest,
): string | undefined {
  if (deltas.couponCode !== undefined) {
    return deltas.couponCode ?? undefined;
  }

  return base.couponCode;
}

function applyPreviewDeltas(
  base: CheckoutSessionRequest,
  deltas: CheckoutPreviewRequest,
): CheckoutSessionRequest {
  if (base.kind !== "plan") {
    return base;
  }

  const addonCodes = resolvePreviewAddonCodes(base, deltas);
  const couponCode = resolvePreviewCouponCode(base, deltas);

  return {
    kind: "plan",
    planCode: base.planCode,
    ...(addonCodes != null && addonCodes.length > 0 ? { addonCodes } : {}),
    ...(couponCode == null ? {} : { couponCode }),
    ...(base.ref == null ? {} : { ref: base.ref }),
    ...(base.daisyChainId == null ? {} : { daisyChainId: base.daisyChainId }),
    ...(base.returnUrl == null ? {} : { returnUrl: base.returnUrl }),
  };
}

export async function previewCheckoutSession(
  deltas: CheckoutPreviewRequest,
  clerkUserId: string | null,
  sessionToken: string | null,
): Promise<PreviewCheckoutSessionResult> {
  const { t } = await getT("checkout", { lng: "en" });

  const claims =
    sessionToken == null ? null : verifyCheckoutSession(sessionToken);
  if (claims == null) {
    return {
      ok: false,
      code: "SESSION_INVALID",
      message: t("errors.sessionInvalid"),
    };
  }

  const base = claimsToSessionRequest(claims);
  if (base == null) {
    return {
      ok: false,
      code: "SESSION_INVALID",
      message: t("errors.sessionInvalid"),
    };
  }

  return createCheckoutSession(applyPreviewDeltas(base, deltas), clerkUserId);
}
