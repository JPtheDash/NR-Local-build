import { createHash } from "node:crypto";

import type {
  AccountPurchase,
  BillingInfoCreate,
  InvoiceCollection,
  PurchaseCreate,
} from "recurly";

import type { CheckoutSessionClaims } from "@/lib/checkout-session";
import type { SubscribeShipping } from "@/lib/checkout/subscribe";
import { mapSubscribeShippingToRecurly } from "@/lib/checkout/shipping-address";
import { PDF_BUNDLE_ID_CUSTOM_FIELD } from "@/lib/pdf-bundle/constants";
import type { RecurlyMutateOptions } from "@/lib/recurly/client";
import {
  getIdempotencyKeyHeaders,
  getRecurlyClient,
} from "@/lib/recurly/client";

export type PaymentInput =
  | { type: "token"; tokenId: string }
  | { type: "stored"; billingInfoId: string };

export type AccountRef =
  | { type: "existing_account"; existingAccountId: string }
  | { type: "clerk_user"; clerkUserId: string; email: string };

export type BuildPurchaseInput = {
  claims: CheckoutSessionClaims;
  account: AccountRef;
  payment?: PaymentInput;
  shipping?: SubscribeShipping;
  threeDSecureActionResultTokenId?: string;
  currency?: "USD";
};

// Recurly preview requires billing info with a full address even when no charge is made.
// This stub is server-only and never comes from the client. Guest responses strip tax
// in create-session.ts (omitTax) so users are not shown location-based tax estimates.
const GUEST_PREVIEW_ACCOUNT: AccountPurchase = {
  code: "checkout-guest-preview",
  billingInfo: {
    firstName: "Guest",
    lastName: "Preview",
    number: "4111111111111111",
    month: "12",
    year: "2030",
    address: {
      street1: "123 Main St",
      city: "New York",
      region: "NY",
      postalCode: "10001",
      country: "US",
    },
  },
};

function buildAccountBlock(account: AccountRef): AccountPurchase {
  if (account.type === "existing_account") {
    return { id: account.existingAccountId };
  }

  return {
    code: account.clerkUserId,
    email: account.email,
    customFields: [{ name: "clerk_user_id", value: account.clerkUserId }],
  };
}

function buildTokenBillingInfo(
  payment: Extract<PaymentInput, { type: "token" }>,
  threeDSecureActionResultTokenId?: string,
): BillingInfoCreate {
  const billingInfo: BillingInfoCreate = { tokenId: payment.tokenId };

  if (threeDSecureActionResultTokenId != null) {
    billingInfo.threeDSecureActionResultTokenId =
      threeDSecureActionResultTokenId;
  }

  return billingInfo;
}

function buildSubscriptionPayload(
  claims: CheckoutSessionClaims,
  shipping?: SubscribeShipping,
): Pick<PurchaseCreate, "subscriptions" | "lineItems" | "couponCodes"> {
  if (claims.kind === "plan") {
    const payload: Pick<
      PurchaseCreate,
      "subscriptions" | "lineItems" | "couponCodes"
    > = {
      subscriptions: [
        {
          planCode: claims.planCode,
          addOns: (claims.addonCodes ?? []).map((code) => ({ code })),
          ...(shipping == null
            ? {}
            : { shipping: mapSubscribeShippingToRecurly(shipping) }),
        },
      ],
    };

    if (claims.couponCode != null) {
      payload.couponCodes = [claims.couponCode];
    }

    return payload;
  }

  if (claims.kind === "credits") {
    return {
      lineItems: [{ itemCode: claims.creditItemCode, quantity: 1 }],
    };
  }

  if (claims.kind === "pdf") {
    return {
      lineItems: [
        {
          itemCode: claims.pdfItemCode,
          quantity: 1,
          // Ties the resulting invoice line item to the exact bundle so the
          // webhook backstop never has to guess which pending bundle was paid.
          ...(claims.pdfBundleId == null
            ? {}
            : {
                customFields: [
                  {
                    name: PDF_BUNDLE_ID_CUSTOM_FIELD,
                    value: claims.pdfBundleId,
                  },
                ],
              }),
        },
      ],
    };
  }

  if (claims.kind === "gift") {
    return {
      subscriptions: [{ planCode: claims.giftPlanCode }],
    };
  }

  if (claims.kind === "donate") {
    const giftItemCodes =
      claims.thresholdCents != null &&
      claims.amountCents >= claims.thresholdCents
        ? (claims.giftItemCodes ?? [])
        : [];

    return {
      lineItems: [
        {
          itemCode: claims.donationItemCode,
          quantity: 1,
          unitAmount: claims.amountCents / 100,
        },
        ...giftItemCodes.map((itemCode) => ({
          itemCode,
          quantity: 1,
          unitAmount: 0,
        })),
      ],
    };
  }

  throw new Error(`Unsupported checkout claims kind: ${claims.kind}`);
}

export function buildPurchaseBody(input: BuildPurchaseInput): PurchaseCreate {
  const {
    claims,
    account,
    payment,
    shipping,
    threeDSecureActionResultTokenId,
    currency = "USD",
  } = input;

  const accountBlock = buildAccountBlock(account);
  const purchase: PurchaseCreate = {
    currency,
    account: accountBlock,
    ...buildSubscriptionPayload(claims, shipping),
  };

  if (payment == null) {
    return purchase;
  }

  if (payment.type === "stored") {
    purchase.billingInfoId = payment.billingInfoId;
    return purchase;
  }

  purchase.account = {
    ...accountBlock,
    billingInfo: buildTokenBillingInfo(
      payment,
      threeDSecureActionResultTokenId,
    ),
  };

  return purchase;
}

export function buildPreviewPurchaseBody(input: {
  claims: CheckoutSessionClaims;
  account?: AccountRef;
  currency?: "USD";
}): PurchaseCreate {
  return {
    currency: input.currency ?? "USD",
    account:
      input.account == null
        ? GUEST_PREVIEW_ACCOUNT
        : buildAccountBlock(input.account),
    ...buildSubscriptionPayload(input.claims),
  };
}

type RecurlyMutateFn<TBody> = (
  body: TBody,
  options?: { headers?: Record<string, string> },
) => Promise<InvoiceCollection>;

// Recurly replays the response stored under a key, so each 3DS retry needs its own key.
export function buildPurchaseIdempotencyKey(
  sessionKey: string,
  threeDSecureActionResultTokenId: string | undefined,
): string {
  if (threeDSecureActionResultTokenId == null) {
    return sessionKey;
  }

  const resultTokenHash = createHash("sha256")
    .update(threeDSecureActionResultTokenId)
    .digest("hex")
    .slice(0, 16);
  return `${sessionKey}-3ds-${resultTokenHash}`;
}

export async function createPurchase(
  body: PurchaseCreate,
  options: RecurlyMutateOptions,
): Promise<InvoiceCollection> {
  const client = getRecurlyClient();
  // eslint-disable-next-line @typescript-eslint/consistent-type-assertions
  const createPurchaseWithOptions = client.createPurchase.bind(
    client,
  ) as RecurlyMutateFn<PurchaseCreate>;
  return createPurchaseWithOptions(body, getIdempotencyKeyHeaders(options));
}

export async function previewPurchase(
  body: PurchaseCreate,
): Promise<InvoiceCollection> {
  return getRecurlyClient().previewPurchase(body);
}
