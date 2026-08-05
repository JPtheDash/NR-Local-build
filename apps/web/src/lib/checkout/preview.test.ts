import { beforeEach, describe, expect, it, vi } from "vitest";

const mockVerifyCheckoutSession = vi.hoisted(() => vi.fn());
const mockCreateCheckoutSession = vi.hoisted(() => vi.fn());

vi.mock("@/lib/checkout-session", () => ({
  verifyCheckoutSession: mockVerifyCheckoutSession,
}));

vi.mock("@/lib/checkout/create-session", () => ({
  createCheckoutSession: mockCreateCheckoutSession,
}));

import { previewCheckoutSession } from "@/lib/checkout/preview";

const planClaims = {
  sid: "sid-1",
  typ: "checkout" as const,
  kind: "plan" as const,
  planCode: "nr-monthly",
  addonCodes: ["nr-print"],
  couponCode: "SAVE10",
  currency: "USD" as const,
  totalCents: 999,
  idk: "idk-1",
  iat: 1,
  exp: 3601,
};

beforeEach(() => {
  mockVerifyCheckoutSession.mockReset();
  mockCreateCheckoutSession.mockReset();
});

describe("previewCheckoutSession", () => {
  it("returns SESSION_INVALID when the checkout cookie is missing", async () => {
    mockVerifyCheckoutSession.mockReturnValue(null);

    const result = await previewCheckoutSession({}, null, "session-token");

    expect(result).toEqual({
      ok: false,
      code: "SESSION_INVALID",
      message: "Checkout session is missing or expired.",
    });
    expect(mockCreateCheckoutSession).not.toHaveBeenCalled();
  });

  it("returns SESSION_INVALID when plan claims are missing planCode", async () => {
    mockVerifyCheckoutSession.mockReturnValue({
      ...planClaims,
      planCode: undefined,
    });

    const result = await previewCheckoutSession({}, null, "session-token");

    expect(result).toEqual({
      ok: false,
      code: "SESSION_INVALID",
      message: "Checkout session is missing or expired.",
    });
    expect(mockCreateCheckoutSession).not.toHaveBeenCalled();
  });

  it("merges coupon and addon deltas before re-pricing", async () => {
    mockVerifyCheckoutSession.mockReturnValue(planClaims);
    mockCreateCheckoutSession.mockResolvedValue({
      ok: true,
      pricing: {
        lineItems: [],
        subtotalCents: 899,
        taxCents: null,
        totalCents: 899,
        currency: "USD",
      },
      claims: { ...planClaims, sid: "sid-2", idk: "idk-2", totalCents: 899 },
    });

    const result = await previewCheckoutSession(
      { couponCode: "NEWCOUPON", addonCodes: ["nr-digital"] },
      "user_123",
      "session-token",
    );

    expect(result.ok).toBe(true);
    expect(mockCreateCheckoutSession).toHaveBeenCalledWith(
      {
        kind: "plan",
        planCode: "nr-monthly",
        addonCodes: ["nr-digital"],
        couponCode: "NEWCOUPON",
      },
      "user_123",
    );
  });

  it("removes the coupon when couponCode is null", async () => {
    mockVerifyCheckoutSession.mockReturnValue(planClaims);
    mockCreateCheckoutSession.mockResolvedValue({
      ok: true,
      pricing: {
        lineItems: [],
        subtotalCents: 999,
        taxCents: null,
        totalCents: 999,
        currency: "USD",
      },
      claims: { ...planClaims, sid: "sid-2", idk: "idk-2" },
    });

    await previewCheckoutSession({ couponCode: null }, null, "session-token");

    expect(mockCreateCheckoutSession).toHaveBeenCalledWith(
      {
        kind: "plan",
        planCode: "nr-monthly",
        addonCodes: ["nr-print"],
      },
      null,
    );
  });

  it("clears addons when addonCodes is an empty array", async () => {
    mockVerifyCheckoutSession.mockReturnValue(planClaims);
    mockCreateCheckoutSession.mockResolvedValue({
      ok: true,
      pricing: {
        lineItems: [],
        subtotalCents: 999,
        taxCents: null,
        totalCents: 999,
        currency: "USD",
      },
      claims: { ...planClaims, sid: "sid-2", idk: "idk-2" },
    });

    await previewCheckoutSession({ addonCodes: [] }, null, "session-token");

    expect(mockCreateCheckoutSession).toHaveBeenCalledWith(
      {
        kind: "plan",
        planCode: "nr-monthly",
        couponCode: "SAVE10",
      },
      null,
    );
  });

  it("forwards returnUrl from the claims when re-pricing", async () => {
    mockVerifyCheckoutSession.mockReturnValue({
      ...planClaims,
      returnUrl: "/account",
    });
    mockCreateCheckoutSession.mockResolvedValue({
      ok: true,
      pricing: {
        lineItems: [],
        subtotalCents: 899,
        taxCents: null,
        totalCents: 899,
        currency: "USD",
      },
      claims: { ...planClaims, sid: "sid-2", idk: "idk-2", totalCents: 899 },
    });

    await previewCheckoutSession(
      { couponCode: "NEWCOUPON" },
      "user_123",
      "session-token",
    );

    expect(mockCreateCheckoutSession).toHaveBeenCalledWith(
      {
        kind: "plan",
        planCode: "nr-monthly",
        addonCodes: ["nr-print"],
        couponCode: "NEWCOUPON",
        returnUrl: "/account",
      },
      "user_123",
    );
  });

  it("ignores coupon and addon deltas for non-plan sessions", async () => {
    mockVerifyCheckoutSession.mockReturnValue({
      sid: "sid-1",
      typ: "checkout" as const,
      kind: "gift" as const,
      giftPlanCode: "nr-gift-monthly",
      currency: "USD" as const,
      totalCents: 4999,
      idk: "idk-1",
      iat: 1,
      exp: 3601,
    });
    mockCreateCheckoutSession.mockResolvedValue({
      ok: true,
      pricing: {
        lineItems: [],
        subtotalCents: 4999,
        taxCents: null,
        totalCents: 4999,
        currency: "USD",
      },
      claims: {
        sid: "sid-2",
        typ: "checkout" as const,
        kind: "gift" as const,
        giftPlanCode: "nr-gift-monthly",
        currency: "USD" as const,
        totalCents: 4999,
        idk: "idk-2",
        iat: 1,
        exp: 3601,
      },
    });

    await previewCheckoutSession(
      { couponCode: "IGNORED", addonCodes: ["ignored"] },
      null,
      "session-token",
    );

    expect(mockCreateCheckoutSession).toHaveBeenCalledWith(
      { kind: "gift", giftPlanCode: "nr-gift-monthly" },
      null,
    );
  });
});
