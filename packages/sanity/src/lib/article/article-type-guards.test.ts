import { describe, expect, it } from "vitest";

import {
  isMediaArticle,
  isPodcastArticle,
  isStandardArticle,
  isVideoArticle,
} from "./article-type-guards";

describe("isVideoArticle", () => {
  it("returns true for video articles", () => {
    expect(isVideoArticle({ articleType: "video" })).toBe(true);
  });

  it("returns false for other article types", () => {
    expect(isVideoArticle({ articleType: "article" })).toBe(false);
    expect(isVideoArticle({ articleType: "podcast" })).toBe(false);
    expect(isVideoArticle(undefined)).toBe(false);
  });
});

describe("isPodcastArticle", () => {
  it("returns true for podcast articles", () => {
    expect(isPodcastArticle({ articleType: "podcast" })).toBe(true);
  });

  it("returns false for other article types", () => {
    expect(isPodcastArticle({ articleType: "video" })).toBe(false);
    expect(isPodcastArticle({ articleType: "article" })).toBe(false);
  });
});

describe("isMediaArticle", () => {
  it("returns true for video and podcast articles", () => {
    expect(isMediaArticle({ articleType: "video" })).toBe(true);
    expect(isMediaArticle({ articleType: "podcast" })).toBe(true);
  });

  it("returns false for standard articles", () => {
    expect(isMediaArticle({ articleType: "article" })).toBe(false);
    expect(isMediaArticle(undefined)).toBe(false);
  });
});

describe("isStandardArticle", () => {
  it("returns true for article type and missing type", () => {
    expect(isStandardArticle({ articleType: "article" })).toBe(true);
    expect(isStandardArticle({})).toBe(true);
    expect(isStandardArticle(undefined)).toBe(true);
  });

  it("returns false for media article types", () => {
    expect(isStandardArticle({ articleType: "video" })).toBe(false);
    expect(isStandardArticle({ articleType: "podcast" })).toBe(false);
  });
});
