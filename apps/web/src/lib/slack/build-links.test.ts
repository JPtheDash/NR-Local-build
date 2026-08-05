import { describe, expect, it } from "vitest";

import { buildArticleLinks } from "@/lib/slack/build-links";

const siteUrl = "https://www.example.com";

const baseInput = {
  articleId: "abc123",
  slug: "my-slug",
  articleType: "article" as const,
  sectionSlug: "foreign-affairs",
  podcastSeriesSlug: null,
};

describe("buildArticleLinks", () => {
  it("builds a Studio intent deep link to the article", () => {
    const { studioUrl } = buildArticleLinks(
      { ...baseInput, newStatus: "review" },
      siteUrl,
    );

    expect(studioUrl).toBe(
      "https://www.example.com/studio/intent/edit/id=abc123;type=article",
    );
  });

  it("builds a section-prefixed live URL only when the article is published", () => {
    const { liveUrl } = buildArticleLinks(
      { ...baseInput, newStatus: "published" },
      siteUrl,
    );

    expect(liveUrl).toBe("https://www.example.com/foreign-affairs/my-slug");
  });

  it("builds a /podcasts/[series]/[slug] live URL for a podcast article", () => {
    const { liveUrl } = buildArticleLinks(
      {
        ...baseInput,
        articleType: "podcast",
        sectionSlug: null,
        podcastSeriesSlug: "the-editors",
        newStatus: "published",
      },
      siteUrl,
    );

    expect(liveUrl).toBe(
      "https://www.example.com/podcasts/the-editors/my-slug",
    );
  });

  it("returns a null live URL when not published", () => {
    const { liveUrl } = buildArticleLinks(
      { ...baseInput, newStatus: "review" },
      siteUrl,
    );

    expect(liveUrl).toBeNull();
  });

  it("returns a null live URL when published but slug is missing", () => {
    const { liveUrl } = buildArticleLinks(
      { ...baseInput, slug: null, newStatus: "published" },
      siteUrl,
    );

    expect(liveUrl).toBeNull();
  });

  it("returns a null live URL when published but section slug is missing", () => {
    const { liveUrl } = buildArticleLinks(
      { ...baseInput, sectionSlug: null, newStatus: "published" },
      siteUrl,
    );

    expect(liveUrl).toBeNull();
  });
});
