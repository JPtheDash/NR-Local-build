import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/recurly/client", () => ({
  getRecurlyClient: vi.fn(),
  getIdempotencyKeyHeaders: vi.fn(),
}));

import type { CheckoutSessionClaims } from "@/lib/checkout-session";
import { buildPurchaseBody } from "@/lib/recurly/purchase";

const pdfClaims: CheckoutSessionClaims = {
  sid: "sid-1",
  typ: "checkout",
  kind: "pdf",
  pdfItemCode: "pdf-article-bundle",
  pdfBundleId: "bundle-1",
  pdfArticleIds: ["article-a"],
  currency: "USD",
  totalCents: 499,
  idk: "idk-1",
  iat: 0,
  exp: 0,
};

describe("buildPurchaseBody (pdf)", () => {
  it("stamps the bundle id onto the line item as a custom field", () => {
    const body = buildPurchaseBody({
      claims: pdfClaims,
      account: { type: "existing_account", existingAccountId: "acc_1" },
      payment: { type: "stored", billingInfoId: "bi_1" },
    });

    expect(body.lineItems).toEqual([
      {
        itemCode: "pdf-article-bundle",
        quantity: 1,
        customFields: [{ name: "pdf_bundle_id", value: "bundle-1" }],
      },
    ]);
    expect(body.billingInfoId).toBe("bi_1");
  });
});

describe("buildPurchaseBody (donate)", () => {
  it("charges the donation item with the session unit amount", () => {
    const body = buildPurchaseBody({
      claims: {
        sid: "sid-1",
        typ: "checkout",
        kind: "donate",
        donationConfigurationId: "donation-config-1",
        donationItemCode: "otd",
        amountCents: 5000,
        currency: "USD",
        totalCents: 5375,
        idk: "idk-1",
        iat: 0,
        exp: 0,
      },
      account: { type: "existing_account", existingAccountId: "acc_1" },
      payment: { type: "stored", billingInfoId: "bi_1" },
    });

    expect(body.lineItems).toEqual([
      { itemCode: "otd", quantity: 1, unitAmount: 50 },
    ]);
    expect(body.subscriptions).toBeUndefined();
  });

  it("adds $0 gift line items when the threshold is met", () => {
    const body = buildPurchaseBody({
      claims: {
        sid: "sid-1",
        typ: "checkout",
        kind: "donate",
        donationConfigurationId: "donation-config-1",
        donationItemCode: "otd",
        amountCents: 5000,
        thresholdCents: 5000,
        giftItemCodes: ["nr-gift-book", "nr-gift-sticker"],
        currency: "USD",
        totalCents: 5375,
        idk: "idk-1",
        iat: 0,
        exp: 0,
      },
      account: { type: "existing_account", existingAccountId: "acc_1" },
      payment: { type: "stored", billingInfoId: "bi_1" },
    });

    expect(body.lineItems).toEqual([
      { itemCode: "otd", quantity: 1, unitAmount: 50 },
      { itemCode: "nr-gift-book", quantity: 1, unitAmount: 0 },
      { itemCode: "nr-gift-sticker", quantity: 1, unitAmount: 0 },
    ]);
  });

  it("omits gift line items when the amount is below the threshold", () => {
    const body = buildPurchaseBody({
      claims: {
        sid: "sid-1",
        typ: "checkout",
        kind: "donate",
        donationConfigurationId: "donation-config-1",
        donationItemCode: "otd",
        amountCents: 1000,
        thresholdCents: 5000,
        giftItemCodes: ["nr-gift-book"],
        currency: "USD",
        totalCents: 1000,
        idk: "idk-1",
        iat: 0,
        exp: 0,
      },
      account: { type: "existing_account", existingAccountId: "acc_1" },
      payment: { type: "stored", billingInfoId: "bi_1" },
    });

    expect(body.lineItems).toEqual([
      { itemCode: "otd", quantity: 1, unitAmount: 10 },
    ]);
  });
});
