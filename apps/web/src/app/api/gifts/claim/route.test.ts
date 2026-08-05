import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import * as gifts from "@/lib/gifts/claim";
import { POST } from "./route";

const mockAuth = vi.hoisted(() => vi.fn());

vi.mock("@clerk/nextjs/server", () => ({
  auth: mockAuth,
}));

const deliver = (body: unknown = {}) =>
  POST(
    new NextRequest("https://example.com/api/gifts/claim", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  );

beforeEach(() => {
  mockAuth.mockReset();
  mockAuth.mockResolvedValue({
    isAuthenticated: true,
    userId: "user_recipient",
  });
  vi.restoreAllMocks();
});

describe("POST /api/gifts/claim", () => {
  it("returns 401 when the recipient is not signed in", async () => {
    mockAuth.mockResolvedValue({ isAuthenticated: false, userId: null });
    const claimGift = vi.spyOn(gifts, "claimGift");

    const response = await deliver();

    expect(response.status).toBe(401);
    expect(await response.json()).toMatchObject({
      error: { code: "UNAUTHENTICATED" },
    });
    expect(claimGift).not.toHaveBeenCalled();
  });

  it("returns 400 for invalid request bodies", async () => {
    const response = await deliver("not-an-object");

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: { code: "VALIDATION_ERROR" },
    });
  });

  it("returns the claim response on success", async () => {
    const claimGift = vi.spyOn(gifts, "claimGift").mockResolvedValue({
      ok: true,
      response: {
        subscriptionId: "sub_gift_123",
        plan: "nr-gift-monthly",
        accessUntil: 1_800_000_000,
      },
    });

    const response = await deliver({});

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      subscriptionId: "sub_gift_123",
      plan: "nr-gift-monthly",
      accessUntil: 1_800_000_000,
    });
    expect(claimGift).toHaveBeenCalledWith("user_recipient");
  });

  it("maps ALREADY_CLAIMED from claimGift", async () => {
    vi.spyOn(gifts, "claimGift").mockResolvedValue({
      ok: false,
      code: "ALREADY_CLAIMED",
      message: "This gift has already been claimed.",
      httpStatus: 409,
    });

    const response = await deliver({});

    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({
      error: {
        code: "ALREADY_CLAIMED",
        message: "This gift has already been claimed.",
      },
    });
  });

  it("maps NOT_FOUND from claimGift", async () => {
    vi.spyOn(gifts, "claimGift").mockResolvedValue({
      ok: false,
      code: "NOT_FOUND",
      message: "No gift subscription was found for this account.",
      httpStatus: 404,
    });

    const response = await deliver({});

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({
      error: {
        code: "NOT_FOUND",
        message: "No gift subscription was found for this account.",
      },
    });
  });
});
