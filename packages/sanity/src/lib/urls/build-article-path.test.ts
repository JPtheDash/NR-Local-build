import { describe, expect, it } from "vitest";

import { buildArticlePath } from "./build-article-path";

describe("buildArticlePath", () => {
  it("builds a section-prefixed path for a standard article", () => {
    expect(
      buildArticlePath({
        articleType: "article",
        slug: "the-case-for-missile-defense",
        sectionSlug: "foreign-affairs",
      }),
    ).toBe("/foreign-affairs/the-case-for-missile-defense");
  });

  it("returns null for a standard article missing its section", () => {
    expect(
      buildArticlePath({ articleType: "article", slug: "no-section" }),
    ).toBeNull();
  });

  it("builds a /videos/ path for a video article, ignoring section", () => {
    expect(
      buildArticlePath({
        articleType: "video",
        slug: "do-we-have-a-deal",
        sectionSlug: "foreign-affairs",
      }),
    ).toBe("/videos/do-we-have-a-deal");
  });

  it("builds a /podcasts/[series]/[slug] path for a podcast article", () => {
    expect(
      buildArticlePath({
        articleType: "podcast",
        slug: "episode-12",
        podcastSeriesSlug: "the-editors",
      }),
    ).toBe("/podcasts/the-editors/episode-12");
  });

  it("returns null for a podcast article missing its series", () => {
    expect(
      buildArticlePath({ articleType: "podcast", slug: "episode-12" }),
    ).toBeNull();
  });
});
