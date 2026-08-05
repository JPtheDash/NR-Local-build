import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import * as gifts from "@/lib/gifts/gift-article";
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
    new NextRequest("https://example.com/api/gifts/articles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  );

beforeEach(() => {
  mockAuth.mockReset();
  vi.restoreAllMocks();
});

describe("POST /api/gifts/articles", () => {
  it("returns 401 when the user is not authenticated", async () => {
    mockAuth.mockResolvedValue({ isAuthenticated: false, userId: null });

    const response = await deliver({
      email: "friend@example.com",
      articleId: "article_1",
      articlePath: "/foreign-affairs/example-slug",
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

  it("returns the gift response on success", async () => {
    mockAuth.mockResolvedValue({
      isAuthenticated: true,
      userId: "user_1",
      sessionClaims: {
        ents: {
          dca: {
            status: "granted",
            exp: 9_999_999_999,
          },
        },
      },
    });
    const gift = vi.spyOn(gifts, "giftArticle").mockResolvedValue({
      ok: true,
      response: {
        id: 1,
        recipientEmail: "friend@example.com",
        articleUrl: "https://example.com/article/example-slug?bypass_key=t",
        remaining: 4,
      },
    });

    const response = await deliver({
      email: "Friend@Example.com",
      articleId: "article_1",
      articlePath: "/foreign-affairs/example-slug",
      title: "Example Title",
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      id: 1,
      recipientEmail: "friend@example.com",
      articleUrl: "https://example.com/article/example-slug?bypass_key=t",
      remaining: 4,
    });
    expect(gift).toHaveBeenCalledWith(
      {
        email: "friend@example.com",
        articleId: "article_1",
        articlePath: "/foreign-affairs/example-slug",
        title: "Example Title",
      },
      "user_1",
      {
        ents: {
          dca: {
            status: "granted",
            exp: 9_999_999_999,
          },
        },
      },
    );
  });

  it("maps FORBIDDEN from giftArticle", async () => {
    mockAuth.mockResolvedValue({
      isAuthenticated: true,
      userId: "user_1",
      sessionClaims: {},
    });
    vi.spyOn(gifts, "giftArticle").mockResolvedValue({
      ok: false,
      code: "FORBIDDEN",
      message: "An active NR Plus subscription is required to gift articles.",
    });

    const response = await deliver({
      email: "friend@example.com",
      articleId: "article_1",
      articlePath: "/foreign-affairs/example-slug",
    });

    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({
      error: { code: "FORBIDDEN" },
    });
  });
});
