import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  ARTICLE_GIFT_BYPASS_QUERY_PARAM,
  buildGiftArticleUrl,
} from "@/lib/gifts/article-gift-token";

describe("article-gift-token", () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  it("appends the bypass_key query param to the given article path", () => {
    expect(
      buildGiftArticleUrl(
        "https://example.com/",
        "/foreign-affairs/example-slug",
        "token-value",
      ),
    ).toBe(
      `https://example.com/foreign-affairs/example-slug?${ARTICLE_GIFT_BYPASS_QUERY_PARAM}=token-value`,
    );
  });

  it("returns null for an empty path", () => {
    expect(
      buildGiftArticleUrl("https://example.com/", "", "token-value"),
    ).toBeNull();
  });

  it("returns null for an absolute URL", () => {
    expect(
      buildGiftArticleUrl(
        "https://example.com/",
        "https://evil.example/phish",
        "token-value",
      ),
    ).toBeNull();
  });

  it("returns null for a protocol-relative path", () => {
    expect(
      buildGiftArticleUrl(
        "https://example.com/",
        "//evil.example/phish",
        "token-value",
      ),
    ).toBeNull();
  });
});
