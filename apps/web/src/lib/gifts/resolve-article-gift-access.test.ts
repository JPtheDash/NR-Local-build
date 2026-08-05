import { beforeEach, describe, expect, it, vi } from "vitest";

const mockHasValidBypass = vi.hoisted(() => vi.fn());

vi.mock("@/lib/paywall-bypass", () => ({
  hasValidBypass: mockHasValidBypass,
}));

import { resolveArticleGiftAccess } from "@/lib/gifts/resolve-article-gift-access";

beforeEach(() => {
  mockHasValidBypass.mockReset();
});

describe("resolveArticleGiftAccess", () => {
  it("rejects an invalid bypass key", () => {
    mockHasValidBypass.mockReturnValue(false);

    expect(
      resolveArticleGiftAccess({
        bypassKey: "bad",
        articleId: "article_1",
      }),
    ).toBe(false);
    expect(mockHasValidBypass).toHaveBeenCalledWith("bad", {
      articleId: "article_1",
      legacyPostId: undefined,
    });
  });

  it("accepts a valid bypass key for the article", () => {
    mockHasValidBypass.mockReturnValue(true);

    expect(
      resolveArticleGiftAccess({
        bypassKey: "token",
        articleId: "article_1",
      }),
    ).toBe(true);
  });

  it("forwards legacyPostId when provided", () => {
    mockHasValidBypass.mockReturnValue(true);

    expect(
      resolveArticleGiftAccess({
        bypassKey: "token",
        articleId: "article_1",
        legacyPostId: "1995874",
      }),
    ).toBe(true);
    expect(mockHasValidBypass).toHaveBeenCalledWith("token", {
      articleId: "article_1",
      legacyPostId: "1995874",
    });
  });
});
