import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import * as preview from "@/lib/checkout/preview";
import { POST } from "./route";

const mockAuth = vi.hoisted(() => vi.fn());

vi.mock("@/env", () => ({
  env: {
    APP_JWT_SECRET: "test-app-jwt-secret",
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_test_publishable_key",
    NEXT_PUBLIC_SITE_URL: "https://example.com",
  },
}));

vi.mock("@clerk/nextjs/server", () => ({
  auth: mockAuth,
}));

const deliver = (body: unknown) =>
  POST(
    new NextRequest("https://example.com/api/checkout/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  );

beforeEach(() => {
  mockAuth.mockReset();
  mockAuth.mockResolvedValue({ userId: null });
  vi.restoreAllMocks();
});

describe("POST /api/checkout/preview", () => {
  it("returns 400 for invalid request bodies", async () => {
    const response = await deliver(null);

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: { code: "VALIDATION_ERROR" },
    });
  });

  it("returns 401 when the checkout session is invalid", async () => {
    vi.spyOn(preview, "previewCheckoutSession").mockResolvedValue({
      ok: false,
      code: "SESSION_INVALID",
      message: "Checkout session is invalid.",
    });

    const response = await deliver({ couponCode: "SAVE10" });

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({
      error: {
        code: "SESSION_INVALID",
        message: "Checkout session is invalid.",
      },
    });
  });

  it("returns the pricing response on success", async () => {
    const previewCheckoutSession = vi
      .spyOn(preview, "previewCheckoutSession")
      .mockResolvedValue({
        ok: true,
        pricing: {
          lineItems: [
            { description: "NR Digital Subscription", amountCents: 899 },
          ],
          subtotalCents: 899,
          taxCents: null,
          totalCents: 899,
          currency: "USD",
          coupon: { code: "SAVE10", accepted: true },
        },
        claims: {
          sid: "sid-1",
          typ: "checkout",
          kind: "plan",
          planCode: "nr-monthly",
          currency: "USD",
          totalCents: 899,
          idk: "idk-1",
          iat: 1,
          exp: 3601,
        },
        sessionToken: "session-token",
      });

    const response = await deliver({ couponCode: "SAVE10" });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      lineItems: [{ description: "NR Digital Subscription", amountCents: 899 }],
      subtotalCents: 899,
      taxCents: null,
      totalCents: 899,
      currency: "USD",
      coupon: { code: "SAVE10", accepted: true },
    });
    expect(previewCheckoutSession).toHaveBeenCalledWith(
      { couponCode: "SAVE10" },
      null,
      null,
    );
  });
});
