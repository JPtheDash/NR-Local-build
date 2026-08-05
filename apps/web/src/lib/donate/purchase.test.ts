import { beforeEach, describe, expect, it, vi } from "vitest";

const mockVerifyCheckoutSession = vi.hoisted(() => vi.fn());
const mockCreatePurchase = vi.hoisted(() => vi.fn());
const mockBuildPurchaseBody = vi.hoisted(() => vi.fn());
const mockIsRecurlyConfigured = vi.hoisted(() => vi.fn());
const mockClerkClient = vi.hoisted(() => vi.fn());

vi.mock("@clerk/nextjs/server", () => ({
  clerkClient: mockClerkClient,
}));

vi.mock("@/env", () => ({
  env: {
    NEXT_PUBLIC_SITE_URL: "https://example.com",
  },
}));

vi.mock("@/lib/checkout-session", () => ({
  verifyCheckoutSession: mockVerifyCheckoutSession,
}));

vi.mock("@/lib/billing/verify-stored-payment", () => ({
  verifyStoredPaymentMethod: vi.fn().mockResolvedValue(true),
}));

vi.mock("@/lib/recurly/client", () => ({
  isRecurlyConfigured: mockIsRecurlyConfigured,
}));

vi.mock("@/lib/recurly/purchase", () => ({
  buildPurchaseBody: mockBuildPurchaseBody,
  buildPurchaseIdempotencyKey: vi.fn(
    (sessionKey: string, threeDSecureActionResultTokenId?: string) =>
      threeDSecureActionResultTokenId == null
        ? sessionKey
        : `${sessionKey}-3ds-test`,
  ),
  createPurchase: mockCreatePurchase,
}));

import * as checkoutResume from "@/lib/checkout/resume";
import { purchaseDonation } from "@/lib/donate/purchase";
import * as identity from "@/lib/identity";
import * as recurlyErrors from "@/lib/recurly/errors";

const donateClaims = {
  sid: "session_123",
  typ: "checkout" as const,
  kind: "donate" as const,
  donationConfigurationId: "donation-config-1",
  donationItemCode: "otd",
  amountCents: 5000,
  thresholdCents: 5000,
  giftItemCodes: ["nr-gift-book"],
  currency: "USD" as const,
  totalCents: 5000,
  idk: "idk_123",
  iat: 1,
  exp: 9999999999,
};

const baseRequest = {
  donationConfigurationId: "donation-config-1",
  payment: { type: "stored" as const, billingInfoId: "bi_123" },
};

beforeEach(() => {
  vi.restoreAllMocks();
  mockIsRecurlyConfigured.mockReturnValue(true);
  mockVerifyCheckoutSession.mockReturnValue(donateClaims);
  mockClerkClient.mockResolvedValue({
    users: {
      getUser: vi.fn().mockResolvedValue({
        primaryEmailAddress: { emailAddress: "donor@example.com" },
      }),
    },
  });
  vi.spyOn(identity, "resolvePurchaseAccountRef").mockResolvedValue({
    type: "clerk_user",
    clerkUserId: "user_donor",
    email: "donor@example.com",
  });
  mockBuildPurchaseBody.mockReturnValue({ currency: "USD" });
  mockCreatePurchase.mockResolvedValue({
    chargeInvoice: {
      id: "inv_123",
      number: "1001",
    },
  });
  vi.spyOn(checkoutResume, "clearCheckoutResume").mockResolvedValue(void 0);
});

describe("purchaseDonation", () => {
  it("returns SESSION_INVALID when the checkout token is not a donate session", async () => {
    mockVerifyCheckoutSession.mockReturnValue({
      ...donateClaims,
      kind: "plan",
      planCode: "nr-monthly",
    });

    const result = await purchaseDonation(
      baseRequest,
      "user_donor",
      "session-token",
    );

    expect(result).toEqual({
      ok: false,
      code: "SESSION_INVALID",
      message: "Checkout session is missing or expired.",
      httpStatus: 401,
    });
  });

  it("charges the configured donation item and returns book eligibility", async () => {
    const result = await purchaseDonation(
      baseRequest,
      "user_donor",
      "session-token",
    );

    expect(result).toEqual({
      ok: true,
      response: {
        invoiceId: "inv_123",
        invoiceNumber: "1001",
        amountCents: 5000,
        bookEligible: true,
      },
    });
    expect(mockBuildPurchaseBody).toHaveBeenCalledWith(
      expect.objectContaining({
        claims: donateClaims,
        payment: baseRequest.payment,
      }),
    );
    expect(mockCreatePurchase).toHaveBeenCalledWith(
      { currency: "USD" },
      { idempotencyKey: "idk_123" },
    );
    expect(checkoutResume.clearCheckoutResume).toHaveBeenCalledWith(
      "user_donor",
    );
  });

  it("returns bookEligible false for donations below the configured threshold", async () => {
    mockVerifyCheckoutSession.mockReturnValue({
      ...donateClaims,
      amountCents: 1000,
      totalCents: 1000,
    });

    const result = await purchaseDonation(
      baseRequest,
      "user_donor",
      "session-token",
    );

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.response.bookEligible).toBe(false);
    expect(result.response.amountCents).toBe(1000);
  });

  it("rejects when the donation configuration id does not match the session", async () => {
    const result = await purchaseDonation(
      {
        ...baseRequest,
        donationConfigurationId: "other-config",
      },
      "user_donor",
      "session-token",
    );

    expect(result).toEqual({
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Request validation failed.",
      httpStatus: 400,
    });
  });

  it("maps Recurly payment errors", async () => {
    mockCreatePurchase.mockRejectedValue(new Error("declined"));
    vi.spyOn(recurlyErrors, "mapRecurlyError").mockResolvedValue({
      code: "PAYMENT_DECLINED",
      httpStatus: 402,
      message: "Payment was declined.",
    });

    const result = await purchaseDonation(
      baseRequest,
      "user_donor",
      "session-token",
    );

    expect(result).toEqual({
      ok: false,
      code: "PAYMENT_DECLINED",
      message: "Payment was declined.",
      httpStatus: 402,
    });
  });
});
