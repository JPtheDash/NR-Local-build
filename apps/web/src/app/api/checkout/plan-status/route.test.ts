import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type * as CheckoutSessionModule from "@/lib/checkout-session";
import { CHECKOUT_SESSION_HEADER } from "@/lib/checkout-session";
import { GET } from "./route";

const mockAuth = vi.hoisted(() => vi.fn());
const mockVerifyCheckoutSession = vi.hoisted(() => vi.fn());
const mockHasExactLiveSubscription = vi.hoisted(() => vi.fn());

vi.mock("@clerk/nextjs/server", () => ({
  auth: mockAuth,
}));

vi.mock("@/lib/checkout-session", async (importOriginal) => {
  const actual = await importOriginal<typeof CheckoutSessionModule>();
  return {
    ...actual,
    verifyCheckoutSession: mockVerifyCheckoutSession,
  };
});

vi.mock("@/lib/checkout/plan-eligibility", () => ({
  hasExactLiveSubscription: mockHasExactLiveSubscription,
}));

const planClaims = {
  sid: "sid-1",
  typ: "checkout" as const,
  kind: "plan" as const,
  planCode: "nr-monthly",
  currency: "USD" as const,
  totalCents: 899,
  idk: "idk-1",
  iat: 1,
  exp: 3601,
};

const deliver = (headers: Record<string, string> = {}) =>
  GET(
    new NextRequest("https://example.com/api/checkout/plan-status", {
      method: "GET",
      headers,
    }),
  );

beforeEach(() => {
  mockAuth.mockReset();
  mockVerifyCheckoutSession.mockReset();
  mockHasExactLiveSubscription.mockReset();
  mockAuth.mockResolvedValue({ userId: null });
});

describe("GET /api/checkout/plan-status", () => {
  it("returns false when the caller is unauthenticated", async () => {
    mockAuth.mockResolvedValue({ userId: null });

    const response = await deliver({ [CHECKOUT_SESSION_HEADER]: "token" });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ alreadySubscribed: false });
    expect(mockHasExactLiveSubscription).not.toHaveBeenCalled();
  });

  it("sets a no-store cache-control header", async () => {
    mockAuth.mockResolvedValue({ userId: null });

    const response = await deliver({ [CHECKOUT_SESSION_HEADER]: "token" });

    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });

  it("returns false when the session-token header is missing", async () => {
    mockAuth.mockResolvedValue({ userId: "user_1" });

    const response = await deliver();

    expect(await response.json()).toEqual({ alreadySubscribed: false });
    expect(mockVerifyCheckoutSession).not.toHaveBeenCalled();
  });

  it("returns false when the session token is invalid or expired", async () => {
    mockAuth.mockResolvedValue({ userId: "user_1" });
    mockVerifyCheckoutSession.mockReturnValue(null);

    const response = await deliver({ [CHECKOUT_SESSION_HEADER]: "bad-token" });

    expect(await response.json()).toEqual({ alreadySubscribed: false });
    expect(mockHasExactLiveSubscription).not.toHaveBeenCalled();
  });

  it("returns false for a non-plan checkout kind", async () => {
    mockAuth.mockResolvedValue({ userId: "user_1" });
    mockVerifyCheckoutSession.mockReturnValue({
      ...planClaims,
      kind: "upsell",
      subscriptionId: "sub_1",
      currentPlanCode: "nr-monthly",
      clerkUserId: "user_1",
    });

    const response = await deliver({ [CHECKOUT_SESSION_HEADER]: "token" });

    expect(await response.json()).toEqual({ alreadySubscribed: false });
    expect(mockHasExactLiveSubscription).not.toHaveBeenCalled();
  });

  it("returns true when the user already holds the plan", async () => {
    mockAuth.mockResolvedValue({ userId: "user_1" });
    mockVerifyCheckoutSession.mockReturnValue(planClaims);
    mockHasExactLiveSubscription.mockResolvedValue(true);

    const response = await deliver({ [CHECKOUT_SESSION_HEADER]: "token" });

    expect(await response.json()).toEqual({ alreadySubscribed: true });
    expect(mockHasExactLiveSubscription).toHaveBeenCalledWith(
      "user_1",
      "nr-monthly",
    );
  });

  it("returns false when the user does not hold the plan", async () => {
    mockAuth.mockResolvedValue({ userId: "user_1" });
    mockVerifyCheckoutSession.mockReturnValue(planClaims);
    mockHasExactLiveSubscription.mockResolvedValue(false);

    const response = await deliver({ [CHECKOUT_SESSION_HEADER]: "token" });

    expect(await response.json()).toEqual({ alreadySubscribed: false });
  });

  it("degrades to false when the eligibility lookup throws", async () => {
    mockAuth.mockResolvedValue({ userId: "user_1" });
    mockVerifyCheckoutSession.mockReturnValue(planClaims);
    mockHasExactLiveSubscription.mockRejectedValue(new Error("Recurly outage"));

    const response = await deliver({ [CHECKOUT_SESSION_HEADER]: "token" });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ alreadySubscribed: false });
  });
});
