import { beforeEach, describe, expect, it, vi } from "vitest";

const mockAuth = vi.hoisted(() => vi.fn());
vi.mock("@clerk/nextjs/server", () => ({ auth: mockAuth }));

const mockGetCurrentUserSubscription = vi.hoisted(() => vi.fn());
vi.mock("@/lib/account/subscription", () => {
  class MissingBillingInfoError extends Error {
    constructor(subscriptionId: string) {
      super(`No billing info found for subscription ${subscriptionId}`);
      this.name = "MissingBillingInfoError";
    }
  }

  return {
    getCurrentUserSubscription: mockGetCurrentUserSubscription,
    MissingBillingInfoError,
  };
});

const mockIsRecurlyConfigured = vi.hoisted(() => vi.fn());
vi.mock("@/lib/recurly/client", () => ({
  isRecurlyConfigured: mockIsRecurlyConfigured,
}));

import { MissingBillingInfoError } from "@/lib/account/subscription";

import { GET } from "./route";

const SUMMARY = {
  subscription: {
    planName: "Annual Digital + Print Edition",
    status: "active",
    statusLabel: "Active",
    renewalDate: "March 14, 2026",
    priceLabel: "$199 / year",
    benefits: ["Unlimited access to all articles"],
    planCode: "nr-print-annual",
    billingAddress: {
      lines: [
        "69th Flr",
        "One World Trade Center",
        "New York, NY, 10007",
        "United States",
      ],
    },
    paymentMethod: {
      billingInfoId: "bi_1",
      type: "card",
      brand: "visa",
      last4: "1234",
      isDefault: true,
    },
  },
};

describe("GET /api/me/account", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuth.mockResolvedValue({ isAuthenticated: true, userId: "user_1" });
    mockIsRecurlyConfigured.mockReturnValue(true);
    mockGetCurrentUserSubscription.mockResolvedValue(SUMMARY);
  });

  it("rejects unauthenticated requests", async () => {
    mockAuth.mockResolvedValue({ isAuthenticated: false, userId: null });

    const response = await GET();

    expect(response.status).toBe(401);
    expect(mockGetCurrentUserSubscription).not.toHaveBeenCalled();
  });

  it("returns 503 when Recurly is not configured", async () => {
    mockIsRecurlyConfigured.mockReturnValue(false);

    const response = await GET();

    expect(response.status).toBe(503);
    expect(mockGetCurrentUserSubscription).not.toHaveBeenCalled();
  });

  it("returns account summary data for authenticated users", async () => {
    const response = await GET();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(SUMMARY);
    expect(mockGetCurrentUserSubscription).toHaveBeenCalledWith("user_1");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });

  it("returns an error response when the subscription has no billing info", async () => {
    mockGetCurrentUserSubscription.mockRejectedValue(
      new MissingBillingInfoError("sub_1"),
    );

    const response = await GET();

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      error: {
        code: "INTERNAL",
        message:
          "We couldn't find your billing information. Please contact support.",
      },
    });
  });
});
