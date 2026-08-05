import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import * as friends from "@/lib/friends/invite";
import { POST } from "./route";

const mockAuth = vi.hoisted(() => vi.fn());

vi.mock("@/env", () => ({
  env: {
    NEXT_PUBLIC_SITE_URL: "https://example.com",
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_test_publishable_key",
  },
}));

vi.mock("@clerk/nextjs/server", () => ({
  auth: mockAuth,
}));

vi.mock("@/sanity/token", () => ({
  getToken: () => "token",
}));

vi.mock("@/sanity/client", () => ({
  client: {
    withConfig: () => ({
      fetch: vi.fn(),
    }),
  },
}));

const deliver = (body: unknown) =>
  POST(
    new NextRequest("https://example.com/api/friends/invite", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  );

beforeEach(() => {
  mockAuth.mockReset();
  mockAuth.mockResolvedValue({ isAuthenticated: false, userId: null });
  vi.restoreAllMocks();
});

describe("POST /api/friends/invite", () => {
  it("returns 400 for invalid request bodies", async () => {
    const response = await deliver({});

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: { code: "VALIDATION_ERROR" },
    });
  });

  it("returns 400 when daisyChainId is missing", async () => {
    const response = await deliver({
      emails: ["friend@example.com"],
    });

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: { code: "VALIDATION_ERROR" },
    });
  });

  it("returns 400 when more than 12 emails are submitted", async () => {
    const emails = Array.from(
      { length: 13 },
      (_, index) => `friend${index}@example.com`,
    );
    const response = await deliver({ emails, daisyChainId: "daisy-chain-1" });

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: { code: "VALIDATION_ERROR" },
    });
  });

  it("returns 400 when an email is invalid", async () => {
    const response = await deliver({
      emails: ["not-an-email"],
      daisyChainId: "daisy-chain-1",
    });

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: { code: "VALIDATION_ERROR" },
    });
  });

  it("returns 401 when the caller is not signed in", async () => {
    const response = await deliver({
      emails: ["friend@example.com"],
      daisyChainId: "daisy-chain-1",
    });

    expect(response.status).toBe(401);
    expect(await response.json()).toMatchObject({
      error: { code: "UNAUTHENTICATED" },
    });
  });

  it("returns the invite response on success", async () => {
    mockAuth.mockResolvedValue({ isAuthenticated: true, userId: "user_123" });
    const inviteFriends = vi.spyOn(friends, "inviteFriends").mockResolvedValue({
      ok: true,
      response: {
        sentCount: 2,
        emails: ["friend1@example.com", "friend2@example.com"],
      },
    });

    const response = await deliver({
      emails: ["friend1@example.com", "friend2@example.com"],
      daisyChainId: "daisy-chain-1",
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      sentCount: 2,
      emails: ["friend1@example.com", "friend2@example.com"],
    });
    expect(inviteFriends).toHaveBeenCalledWith(
      {
        emails: ["friend1@example.com", "friend2@example.com"],
        daisyChainId: "daisy-chain-1",
      },
      "user_123",
    );
  });

  it("maps not configured errors from inviteFriends", async () => {
    mockAuth.mockResolvedValue({ isAuthenticated: true, userId: "user_123" });
    vi.spyOn(friends, "inviteFriends").mockResolvedValue({
      ok: false,
      code: "NOT_CONFIGURED",
      message: "Invites are not available right now. Please try again later.",
      httpStatus: 503,
    });

    const response = await deliver({
      emails: ["friend@example.com"],
      daisyChainId: "daisy-chain-1",
    });

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({
      message: "Invites are not available right now. Please try again later.",
    });
  });
});
