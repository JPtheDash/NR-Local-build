import { beforeEach, describe, expect, it, vi } from "vitest";

const mockAuth = vi.hoisted(() => vi.fn());
const mockResolveArticleGiftAccess = vi.hoisted(() => vi.fn());
const mockUnlockArticle = vi.hoisted(() => vi.fn());
const mockParseEntitlementSessionClaims = vi.hoisted(() => vi.fn());

vi.mock("@clerk/nextjs/server", () => ({
  auth: mockAuth,
}));

vi.mock("@/lib/gifts/resolve-article-gift-access", () => ({
  resolveArticleGiftAccess: mockResolveArticleGiftAccess,
}));

vi.mock("@/lib/meter", () => ({
  unlockArticle: mockUnlockArticle,
}));

vi.mock("@/lib/entitlements", () => ({
  parseEntitlementSessionClaims: mockParseEntitlementSessionClaims,
}));

import { resolveLockedArticleAccess } from "./resolve-locked-article-access";

beforeEach(() => {
  mockAuth.mockReset();
  mockResolveArticleGiftAccess.mockReset();
  mockUnlockArticle.mockReset();
  mockParseEntitlementSessionClaims.mockReset();
  mockParseEntitlementSessionClaims.mockReturnValue({});
});

describe("resolveLockedArticleAccess", () => {
  it("ignores blank bypass keys and shows create-account for anonymous users", async () => {
    mockAuth.mockResolvedValue({ isAuthenticated: false, userId: null });

    await expect(
      resolveLockedArticleAccess({
        articleId: "article-1",
        bypassKey: "   ",
      }),
    ).resolves.toEqual({
      locked: true,
      bannerVariant: "createAccount",
      freeRemaining: 0,
    });

    expect(mockResolveArticleGiftAccess).not.toHaveBeenCalled();
  });

  it("rejects invalid bypass keys instead of unlocking", async () => {
    mockResolveArticleGiftAccess.mockReturnValue(false);
    mockAuth.mockResolvedValue({ isAuthenticated: false, userId: null });

    await expect(
      resolveLockedArticleAccess({
        articleId: "article-1",
        bypassKey: "any-key",
      }),
    ).resolves.toEqual({
      locked: true,
      bannerVariant: "createAccount",
      freeRemaining: 0,
    });

    expect(mockResolveArticleGiftAccess).toHaveBeenCalledWith({
      bypassKey: "any-key",
      articleId: "article-1",
    });
  });

  it("unlocks only when bypass validation succeeds", async () => {
    mockResolveArticleGiftAccess.mockReturnValue(true);

    await expect(
      resolveLockedArticleAccess({
        articleId: "article-1",
        bypassKey: "good-key",
      }),
    ).resolves.toEqual({ locked: false, reason: "bypass" });

    expect(mockAuth).not.toHaveBeenCalled();
  });

  it("unlocks via meter for authenticated users with remaining quota", async () => {
    mockAuth.mockResolvedValue({
      isAuthenticated: true,
      userId: "user_1",
      sessionClaims: { paywall: {} },
    });
    mockUnlockArticle.mockResolvedValue({
      access: "free_quota",
      freeRemaining: 2,
    });

    await expect(
      resolveLockedArticleAccess({ articleId: "article-1" }),
    ).resolves.toEqual({ locked: false, reason: "meter" });

    expect(mockUnlockArticle).toHaveBeenCalledWith(
      "user_1",
      "article-1",
      {},
      undefined,
      undefined,
    );
  });

  it("meters against the article's required entitlement code, not the default scope", async () => {
    mockAuth.mockResolvedValue({
      isAuthenticated: true,
      userId: "user_1",
      sessionClaims: { ents: { dca: { status: "granted", exp: 1 } } },
    });
    mockUnlockArticle.mockResolvedValue({ access: "denied", freeRemaining: 0 });

    await expect(
      resolveLockedArticleAccess({
        articleId: "article-1",
        requiredEntitlementCode: "nrplus",
      }),
    ).resolves.toEqual({
      locked: true,
      bannerVariant: "zeroArticlesLeft",
      freeRemaining: 0,
    });

    expect(mockUnlockArticle).toHaveBeenCalledWith(
      "user_1",
      "article-1",
      {},
      "nrplus",
      undefined,
    );
  });

  it("falls back to the default scope when the article has no entitlement code", async () => {
    mockAuth.mockResolvedValue({
      isAuthenticated: true,
      userId: "user_1",
      sessionClaims: {},
    });
    mockUnlockArticle.mockResolvedValue({ access: "subscriber" });

    await expect(
      resolveLockedArticleAccess({
        articleId: "article-1",
        requiredEntitlementCode: null,
      }),
    ).resolves.toEqual({ locked: false, reason: "meter" });

    expect(mockUnlockArticle).toHaveBeenCalledWith(
      "user_1",
      "article-1",
      {},
      undefined,
      undefined,
    );
  });

  it("shows zero-articles banner when meter denies access", async () => {
    mockAuth.mockResolvedValue({
      isAuthenticated: true,
      userId: "user_1",
      sessionClaims: {},
    });
    mockUnlockArticle.mockResolvedValue({
      access: "denied",
      freeRemaining: 0,
    });

    await expect(
      resolveLockedArticleAccess({ articleId: "article-1" }),
    ).resolves.toEqual({
      locked: true,
      bannerVariant: "zeroArticlesLeft",
      freeRemaining: 0,
    });
  });
});
