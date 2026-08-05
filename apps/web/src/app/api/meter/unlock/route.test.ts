import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { resetMeterStoreForTests } from "@/lib/meter-store";
import * as meter from "@/lib/meter";
import * as giftAccess from "@/lib/gifts/resolve-article-gift-access";
import { POST } from "./route";

const mockAuth = vi.hoisted(() => vi.fn());

vi.mock("@/env", () => ({
  env: {
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_test_publishable_key",
    NEXT_PUBLIC_SITE_URL: "https://example.com",
    PAYWALL_BYPASS_SECRET: "sanity-unit-test-passphrase",
    DATABASE_URL: "postgres://test",
  },
}));

vi.mock("@clerk/nextjs/server", () => ({
  auth: mockAuth,
}));

const deliver = (body: unknown) =>
  POST(
    new NextRequest("https://example.com/api/meter/unlock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  );

beforeEach(() => {
  mockAuth.mockReset();
  resetMeterStoreForTests();
  vi.restoreAllMocks();
});

describe("POST /api/meter/unlock", () => {
  it("returns 401 when the user is not authenticated", async () => {
    mockAuth.mockResolvedValue({ isAuthenticated: false, userId: null });

    const response = await deliver({ articleId: "article_1" });

    expect(response.status).toBe(401);
    expect(await response.json()).toMatchObject({
      error: { code: "UNAUTHENTICATED" },
    });
  });

  it("returns gifted without auth when bypass_key is valid", async () => {
    mockAuth.mockResolvedValue({ isAuthenticated: false, userId: null });
    vi.spyOn(giftAccess, "resolveArticleGiftAccess").mockReturnValue(true);

    const response = await deliver({
      articleId: "article_1",
      slug: "example-slug",
      bypassKey: "gift-token",
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ access: "gifted" });
    expect(giftAccess.resolveArticleGiftAccess).toHaveBeenCalledWith({
      bypassKey: "gift-token",
      articleId: "article_1",
    });
    expect(mockAuth).not.toHaveBeenCalled();
  });

  it("falls through to auth when bypass_key is invalid", async () => {
    mockAuth.mockResolvedValue({ isAuthenticated: false, userId: null });
    vi.spyOn(giftAccess, "resolveArticleGiftAccess").mockReturnValue(false);

    const response = await deliver({
      articleId: "article_1",
      bypassKey: "bad-token",
    });

    expect(response.status).toBe(401);
    expect(await response.json()).toMatchObject({
      error: { code: "UNAUTHENTICATED" },
    });
  });

  it("returns 400 for invalid request bodies", async () => {
    mockAuth.mockResolvedValue({
      isAuthenticated: true,
      userId: "user_1",
      sessionClaims: {},
    });

    const response = await deliver({});

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: { code: "VALIDATION_ERROR" },
    });
  });

  it("returns 400 when articleId exceeds 64 characters", async () => {
    mockAuth.mockResolvedValue({
      isAuthenticated: true,
      userId: "user_1",
      sessionClaims: {},
    });

    const response = await deliver({
      articleId: "a".repeat(65),
    });

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: { code: "VALIDATION_ERROR" },
    });
  });

  it("returns the unlock decision on success", async () => {
    mockAuth.mockResolvedValue({
      isAuthenticated: true,
      userId: "user_1",
      sessionClaims: {},
    });
    vi.spyOn(meter, "unlockArticle").mockResolvedValue({
      access: "free_quota",
      freeRemaining: 2,
    });

    const response = await deliver({ articleId: "article_1" });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      access: "free_quota",
      freeRemaining: 2,
    });
    expect(meter.unlockArticle).toHaveBeenCalledWith(
      "user_1",
      "article_1",
      {},
      "dca",
      undefined,
    );
  });

  it("returns denied as a normal 200 response", async () => {
    mockAuth.mockResolvedValue({
      isAuthenticated: true,
      userId: "user_1",
      sessionClaims: {},
    });
    vi.spyOn(meter, "unlockArticle").mockResolvedValue({
      access: "denied",
      freeRemaining: 0,
      creditsRemaining: 0,
    });

    const response = await deliver({ articleId: "article_1" });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      access: "denied",
      freeRemaining: 0,
      creditsRemaining: 0,
    });
  });
});
