import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as subscribe from "@/lib/checkout/subscribe";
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
    new NextRequest("https://example.com/api/checkout/subscribe", {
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

describe("POST /api/checkout/subscribe", () => {
  it("returns 400 for invalid request bodies", async () => {
    const response = await deliver({
      payment: { type: "invalid" },
    });

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: { code: "VALIDATION_ERROR" },
    });
  });

  it("returns 400 when payment token id is empty", async () => {
    const response = await deliver({
      payment: { type: "token", tokenId: "" },
      email: "guest@example.com",
    });

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: { code: "VALIDATION_ERROR" },
    });
  });

  it("returns 400 when email is invalid", async () => {
    const response = await deliver({
      payment: { type: "token", tokenId: "tok_123" },
      email: "not-an-email",
    });

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: { code: "VALIDATION_ERROR" },
    });
  });

  it("returns the subscribe response on success", async () => {
    const subscribeCheckout = vi
      .spyOn(subscribe, "subscribeCheckout")
      .mockResolvedValue({
        ok: true,
        response: {
          kind: "plan",
          subscriptionId: "sub_123",
          invoiceNumber: "1001",
          accountCreated: false,
        },
      });

    const response = await deliver({
      payment: { type: "token", tokenId: "tok_123" },
      email: "guest@example.com",
      shipping: {
        firstName: "Jane",
        lastName: "Doe",
        addressLine1: "123 Main St",
        city: "New York",
        state: "NY",
        postalCode: "10001",
        country: "US",
      },
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      kind: "plan",
      subscriptionId: "sub_123",
      invoiceNumber: "1001",
      accountCreated: false,
    });
    expect(subscribeCheckout).toHaveBeenCalledWith(
      {
        payment: { type: "token", tokenId: "tok_123" },
        email: "guest@example.com",
        shipping: {
          firstName: "Jane",
          lastName: "Doe",
          addressLine1: "123 Main St",
          city: "New York",
          state: "NY",
          postalCode: "10001",
          country: "US",
        },
      },
      null,
      null,
    );
  });

  it("maps payment errors from subscribeCheckout", async () => {
    vi.spyOn(subscribe, "subscribeCheckout").mockResolvedValue({
      ok: false,
      code: "THREE_D_SECURE_REQUIRED",
      message: "Additional authentication is required.",
      httpStatus: 422,
      details: { actionTokenId: "3ds_token" },
    });

    const response = await deliver({
      payment: { type: "token", tokenId: "tok_123" },
      email: "guest@example.com",
    });

    expect(response.status).toBe(422);
    expect(await response.json()).toEqual({
      error: {
        code: "THREE_D_SECURE_REQUIRED",
        message: "Additional authentication is required.",
        details: { actionTokenId: "3ds_token" },
      },
    });
  });
});
