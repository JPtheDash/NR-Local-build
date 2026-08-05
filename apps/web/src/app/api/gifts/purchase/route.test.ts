import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import * as gifts from "@/lib/gifts/purchase";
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
    new NextRequest("https://example.com/api/gifts/purchase", {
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

describe("POST /api/gifts/purchase", () => {
  it("returns 400 for invalid request bodies", async () => {
    const response = await deliver({});

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: { code: "VALIDATION_ERROR" },
    });
  });

  it("returns 400 when payment token id is empty", async () => {
    const response = await deliver({
      payment: { type: "token", tokenId: "" },
      email: "gifter@example.com",
      recipient: { email: "recipient@example.com" },
    });

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: { code: "VALIDATION_ERROR" },
    });
  });

  it("returns 400 when recipient email is invalid", async () => {
    const response = await deliver({
      payment: { type: "token", tokenId: "tok_123" },
      email: "gifter@example.com",
      recipient: { email: "not-an-email" },
    });

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: { code: "VALIDATION_ERROR" },
    });
  });

  it("returns the gift purchase response on success", async () => {
    const purchaseGift = vi.spyOn(gifts, "purchaseGift").mockResolvedValue({
      ok: true,
      response: {
        giftId: "inv_123",
        recipientEmail: "recipient@example.com",
        deliverAt: "2026-06-23T12:00:00.000Z",
        subscriptionId: "sub_123",
      },
    });

    const response = await deliver({
      payment: { type: "token", tokenId: "tok_123" },
      email: "gifter@example.com",
      recipient: { email: "recipient@example.com", name: "Gift Recipient" },
      message: "Enjoy NR+!",
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      giftId: "inv_123",
      recipientEmail: "recipient@example.com",
      deliverAt: "2026-06-23T12:00:00.000Z",
      subscriptionId: "sub_123",
    });
    expect(purchaseGift).toHaveBeenCalledWith(
      {
        payment: { type: "token", tokenId: "tok_123" },
        email: "gifter@example.com",
        recipient: { email: "recipient@example.com", name: "Gift Recipient" },
        message: "Enjoy NR+!",
      },
      null,
      null,
    );
  });

  it("maps payment errors from purchaseGift", async () => {
    vi.spyOn(gifts, "purchaseGift").mockResolvedValue({
      ok: false,
      code: "THREE_D_SECURE_REQUIRED",
      message: "Additional authentication is required.",
      httpStatus: 422,
      details: { actionTokenId: "3ds_token" },
    });

    const response = await deliver({
      payment: { type: "token", tokenId: "tok_123" },
      email: "gifter@example.com",
      recipient: { email: "recipient@example.com" },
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
