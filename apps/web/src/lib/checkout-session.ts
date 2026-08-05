import jwt from "jsonwebtoken";

import { env } from "@/env";

export const PURCHASABLE_CHECKOUT_KINDS = ["plan", "credits", "pdf"] as const;

export type PurchasableCheckoutKind =
  (typeof PURCHASABLE_CHECKOUT_KINDS)[number];

export const SUBSCRIBE_CHECKOUT_KINDS = [
  ...PURCHASABLE_CHECKOUT_KINDS,
  "upsell",
] as const;

export type SubscribeCheckoutKind = (typeof SUBSCRIBE_CHECKOUT_KINDS)[number];

export function isPurchasableCheckoutKind(
  kind: CheckoutSessionClaims["kind"],
): kind is PurchasableCheckoutKind {
  return kind === "plan" || kind === "credits" || kind === "pdf";
}

export function isSubscribeCheckoutKind(
  kind: CheckoutSessionClaims["kind"],
): kind is SubscribeCheckoutKind {
  return isPurchasableCheckoutKind(kind) || kind === "upsell";
}

type PlanSessionClaims = {
  kind: "plan";
  planCode: string;
  addonCodes?: string[];
  couponCode?: string;
  returnUrl?: string;
};

type GiftSessionClaims = {
  kind: "gift";
  giftPlanCode: string;
};

type DonateSessionClaims = {
  kind: "donate";
  donationConfigurationId: string;
  donationItemCode: string;
  /** Pre-tax donation amount; used as Recurly unitAmount override. */
  amountCents: number;
  /** Gift eligibility threshold from donationConfiguration; omitted when unset. */
  thresholdCents?: number;
  /** Recurly gift item codes added at $0 when the threshold is met. */
  giftItemCodes?: string[];
};

type CreditsSessionClaims = {
  kind: "credits";
  creditItemCode: string;
};

type PdfSessionClaims = {
  kind: "pdf";
  pdfItemCode: string;
  // Assigned when the real session is created; absent from preview stubs.
  pdfBundleId?: string;
  pdfArticleIds: string[];
  recommId?: string;
};

export type UpsellSessionClaims = {
  kind: "upsell";
  subscriptionId: string;
  planCode: string;
  currentPlanCode: string;
  clerkUserId: string;
};

export type CheckoutSessionKindClaims =
  | PlanSessionClaims
  | GiftSessionClaims
  | DonateSessionClaims
  | CreditsSessionClaims
  | PdfSessionClaims
  | UpsellSessionClaims;

export type CheckoutSessionClaims = {
  sid: string;
  typ: "checkout";
  currency: "USD";
  totalCents: number;
  idk: string;
  ref?: string;
  // Sanity checkoutDaisyChain document id for the post-purchase daisy chain.
  daisyChainId?: string;
  iat: number;
  exp: number;
} & CheckoutSessionKindClaims;

export const CHECKOUT_SESSION_HEADER = "X-Checkout-Session-Token";
export const CHECKOUT_JWT_TTL_SECONDS = 3600;
export const CHECKOUT_RESUME_TTL_SECONDS = 24 * 60 * 60;

function getCheckoutJwtSecret(): string {
  const secret = env.APP_JWT_SECRET;
  if (secret == null || secret.length === 0) {
    throw new Error("Missing APP_JWT_SECRET. Set it in .env at the repo root.");
  }
  return secret;
}

export function signCheckoutSession(claims: CheckoutSessionClaims): string {
  return jwt.sign(claims, getCheckoutJwtSecret(), { algorithm: "HS256" });
}

export function verifyCheckoutSession(
  token: string,
): CheckoutSessionClaims | null {
  try {
    // eslint-disable-next-line @typescript-eslint/consistent-type-assertions
    const claims = jwt.verify(token, getCheckoutJwtSecret(), {
      algorithms: ["HS256"],
    }) as CheckoutSessionClaims;

    if (claims.typ !== "checkout") {
      return null;
    }

    return claims;
  } catch {
    return null;
  }
}
