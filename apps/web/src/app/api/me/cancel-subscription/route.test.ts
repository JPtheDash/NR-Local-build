import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockAuth = vi.hoisted(() => vi.fn());
vi.mock("@clerk/nextjs/server", () => ({ auth: mockAuth }));

const mockGetCancelSubscriptionRetentionOffers = vi.hoisted(() => vi.fn());
const mockCancelSubscription = vi.hoisted(() => vi.fn());
vi.mock("@/lib/account/cancel-subscription", () => ({
  getCancelSubscriptionRetentionOffers:
    mockGetCancelSubscriptionRetentionOffers,
  cancelSubscription: mockCancelSubscription,
}));

const mockIsRecurlyConfigured = vi.hoisted(() => vi.fn());
vi.mock("@/lib/recurly/client", () => ({
  isRecurlyConfigured: mockIsRecurlyConfigured,
}));

import { GET, POST } from "./route";

const RETENTION_OFFERS = [
  {
    id: "half-price",
    priceLabel: "$99/year",
    originalPriceLabel: "$199/year",
    available: true,
  },
  {
    id: "pause",
    priceLabel: null,
    originalPriceLabel: null,
    available: true,
  },
  {
    id: "switch-monthly",
    priceLabel: "$14/mo",
    originalPriceLabel: null,
    available: true,
  },
];

const CANCELLATION_SUMMARY = {
  subscriptionId: "sub_1",
  planCode: "nr-print-digital-annual",
  planName: "nr-print-digital-annual",
  accessUntil: "August 1, 2026",
  lossOfAccessItems: [],
};

function postRequest(body: unknown) {
  return new NextRequest("https://example.com/api/me/cancel-subscription", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("GET /api/me/cancel-subscription", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuth.mockResolvedValue({ isAuthenticated: true, userId: "user_1" });
    mockIsRecurlyConfigured.mockReturnValue(true);
    mockGetCancelSubscriptionRetentionOffers.mockResolvedValue(
      RETENTION_OFFERS,
    );
  });

  it("rejects unauthenticated requests", async () => {
    mockAuth.mockResolvedValue({ isAuthenticated: false, userId: null });

    const response = await GET();

    expect(response.status).toBe(401);
    expect(mockGetCancelSubscriptionRetentionOffers).not.toHaveBeenCalled();
  });

  it("returns 503 when Recurly is not configured", async () => {
    mockIsRecurlyConfigured.mockReturnValue(false);

    const response = await GET();

    expect(response.status).toBe(503);
    expect(mockGetCancelSubscriptionRetentionOffers).not.toHaveBeenCalled();
  });

  it("returns 404 when the user has no cancellable subscription", async () => {
    mockGetCancelSubscriptionRetentionOffers.mockResolvedValue(null);

    const response = await GET();

    expect(response.status).toBe(404);
  });

  it("returns retention offers for authenticated users", async () => {
    const response = await GET();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      retentionOffers: RETENTION_OFFERS,
    });
    expect(mockGetCancelSubscriptionRetentionOffers).toHaveBeenCalledWith(
      "user_1",
    );
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });
});

describe("POST /api/me/cancel-subscription", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuth.mockResolvedValue({ isAuthenticated: true, userId: "user_1" });
    mockIsRecurlyConfigured.mockReturnValue(true);
    mockCancelSubscription.mockResolvedValue({
      ok: true,
      summary: CANCELLATION_SUMMARY,
    });
  });

  it("rejects invalid request bodies", async () => {
    const response = await POST(postRequest({ action: "cancel" }));

    expect(response.status).toBe(400);
    expect(mockCancelSubscription).not.toHaveBeenCalled();
  });

  it("rejects unauthenticated requests", async () => {
    mockAuth.mockResolvedValue({ isAuthenticated: false, userId: null });

    const response = await POST(
      postRequest({ subscriptionId: "sub_1", reason: "Too expensive" }),
    );

    expect(response.status).toBe(401);
    expect(mockCancelSubscription).not.toHaveBeenCalled();
  });

  it("returns mutation failures from the lib layer", async () => {
    mockCancelSubscription.mockResolvedValue({
      ok: false,
      code: "VALIDATION_ERROR",
      message: "This subscription is already canceled.",
      httpStatus: 400,
    });

    const response = await POST(postRequest({ subscriptionId: "sub_1" }));

    expect(response.status).toBe(400);
    expect(mockCancelSubscription).toHaveBeenCalledWith("user_1", "sub_1");
  });

  it("returns the cancellation summary after a successful cancel", async () => {
    const response = await POST(
      postRequest({ subscriptionId: "sub_1", reason: "Too expensive" }),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(CANCELLATION_SUMMARY);
    expect(mockCancelSubscription).toHaveBeenCalledWith("user_1", "sub_1");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });

  it("allows cancel without a survey reason", async () => {
    const response = await POST(postRequest({ subscriptionId: "sub_1" }));

    expect(response.status).toBe(200);
    expect(mockCancelSubscription).toHaveBeenCalledWith("user_1", "sub_1");
  });
});
