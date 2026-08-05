import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import * as donate from "@/lib/donate/purchase";
import { POST } from "./route";

const mockAuth = vi.hoisted(() => vi.fn());

vi.mock("@/env", () => ({
  env: {
    CHECKOUT_JWT_SECRET: "test-checkout-jwt-secret",
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_test_publishable_key",
  },
}));

vi.mock("@clerk/nextjs/server", () => ({
  auth: mockAuth,
}));

const deliver = (body: unknown, sessionToken?: string) =>
  POST(
    new NextRequest("https://example.com/api/donate/purchase", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(sessionToken == null
          ? {}
          : { "X-Checkout-Session-Token": sessionToken }),
      },
      body: JSON.stringify(body),
    }),
  );

beforeEach(() => {
  mockAuth.mockReset();
  mockAuth.mockResolvedValue({ userId: "user_donor" });
  vi.restoreAllMocks();
});

describe("POST /api/donate/purchase", () => {
  it("returns 400 for invalid request bodies", async () => {
    const response = await deliver({});

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: { code: "VALIDATION_ERROR" },
    });
  });

  it("returns the donation response on success and forwards the session token", async () => {
    const purchaseDonation = vi
      .spyOn(donate, "purchaseDonation")
      .mockResolvedValue({
        ok: true,
        response: {
          invoiceId: "inv_123",
          invoiceNumber: "1001",
          amountCents: 5000,
          bookEligible: true,
        },
      });

    const response = await deliver(
      {
        donationConfigurationId: "donation-config-1",
        payment: { type: "stored", billingInfoId: "bi_123" },
      },
      "session-token",
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      invoiceId: "inv_123",
      invoiceNumber: "1001",
      amountCents: 5000,
      bookEligible: true,
    });
    expect(purchaseDonation).toHaveBeenCalledWith(
      {
        donationConfigurationId: "donation-config-1",
        payment: { type: "stored", billingInfoId: "bi_123" },
      },
      "user_donor",
      "session-token",
    );
  });
});
