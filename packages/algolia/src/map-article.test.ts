import { describe, expect, it } from "vitest";

import { isSearchable, mapArticle } from "./map-article";
import type { ArticleSync } from "./map-article";

// Only the fields `isSearchable` reads matter here; the sync query returns many
// more, so the rest is cast away.
const baseArticle = {
  noIndex: false,
  status: "published",
  scheduledPublishAt: null,
  title: "A Story",
  slug: "a-story",
  articleType: "article",
  sectionSlug: "politics",
  podcastSeriesSlug: null,
} as unknown as ArticleSync;

describe("isSearchable", () => {
  it("indexes a published article that resolves to a section URL", () => {
    expect(isSearchable(baseArticle)).toBe(true);
  });

  it("indexes a video with a slug even without a section", () => {
    expect(
      isSearchable({
        ...baseArticle,
        articleType: "video",
        sectionSlug: null,
      } as unknown as ArticleSync),
    ).toBe(true);
  });

  it("skips a regular article that has no section to build a URL from", () => {
    expect(isSearchable({ ...baseArticle, sectionSlug: null })).toBe(false);
  });

  it("skips a podcast episode without a series to build a URL from", () => {
    expect(
      isSearchable({
        ...baseArticle,
        articleType: "podcast",
        podcastSeriesSlug: null,
      } as unknown as ArticleSync),
    ).toBe(false);
  });

  it("skips an article with no slug", () => {
    expect(isSearchable({ ...baseArticle, slug: null })).toBe(false);
  });

  it("skips an article with no title", () => {
    expect(isSearchable({ ...baseArticle, title: null })).toBe(false);
  });

  it("skips an article flagged noIndex", () => {
    expect(isSearchable({ ...baseArticle, noIndex: true })).toBe(false);
  });

  it("skips an article that is not yet published", () => {
    expect(isSearchable({ ...baseArticle, status: "draft" })).toBe(false);
  });

  it("skips an article scheduled to publish in the future", () => {
    expect(
      isSearchable({
        ...baseArticle,
        scheduledPublishAt: new Date(Date.now() + 60_000).toISOString(),
      }),
    ).toBe(false);
  });
});

describe("mapArticle", () => {
  it("indexes the article's tag values as a filterable attribute", () => {
    expect(
      mapArticle({ ...baseArticle, tags: ["donald-trump", "the-senate"] }).tags,
    ).toEqual(["donald-trump", "the-senate"]);
  });

  it("indexes an empty tag list for an untagged article", () => {
    expect(mapArticle({ ...baseArticle, tags: null }).tags).toEqual([]);
  });
});
