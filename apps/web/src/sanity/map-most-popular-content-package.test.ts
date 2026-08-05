import { describe, expect, it } from "vitest";

import type { MostPopularArticle } from "@/sanity/map-most-popular-content-package";
import { mapMostPopularContentPackage } from "@/sanity/map-most-popular-content-package";

const validHeroImage = {
  alt: "Article image",
  image: {
    _type: "image" as const,
    asset: { _ref: "image-abc123-800x600-jpg", _type: "reference" as const },
    dimensions: {
      _type: "sanity.imageDimensions" as const,
      width: 800,
      height: 600,
      aspectRatio: 4 / 3,
    },
    lqip: "data:image/webp;base64,test",
    hotspot: null,
    crop: null,
  },
};

const validAuthor = {
  _id: "author-1",
  displayNameByline: "Jane Smith",
  slug: "jane-smith",
  firstName: "Jane",
  middleName: null,
  lastName: "Smith",
  headshot: null,
};

const makeArticle = (
  id: string,
  overrides: Partial<MostPopularArticle> = {},
): MostPopularArticle => ({
  _id: id,
  title: `Article ${id}`,
  slug: `article-${id}`,
  articleType: "article",
  section: { slug: "politics" },
  podcastSeries: null,
  summaryDek: null,
  mobileSummaryDek: null,
  heroImage: validHeroImage,
  byline: { authors: [validAuthor] },
  topics: null,
  featuredVideo: null,
  duration: null,
  ...overrides,
});

describe("mapMostPopularContentPackage", () => {
  it("maps hydrated articles into sticky-ad items, capped at 6", () => {
    const articles = Array.from({ length: 8 }, (_, index) =>
      makeArticle(`article-${index + 1}`),
    );

    const result = mapMostPopularContentPackage({
      articles,
      label: "Most Popular",
    });

    expect(result?.label).toBe("Most Popular");
    expect(result?.items.map(({ id }) => id)).toEqual([
      "article-1",
      "article-2",
      "article-3",
      "article-4",
      "article-5",
      "article-6",
    ]);
    expect(result?.items[0]).toMatchObject({
      title: "Article article-1",
      href: "/politics/article-article-1",
      authors: [{ name: "Jane Smith" }],
    });
  });

  it("backfills unmappable articles with later recommendations", () => {
    const result = mapMostPopularContentPackage({
      articles: [
        makeArticle("article-1"),
        makeArticle("no-image", { heroImage: null }),
        makeArticle("no-title", { title: null }),
        makeArticle("article-2"),
      ],
      label: "Most Popular",
    });

    expect(result?.items.map(({ id }) => id)).toEqual([
      "article-1",
      "article-2",
    ]);
  });

  it("returns null when no article maps", () => {
    const result = mapMostPopularContentPackage({
      articles: [makeArticle("no-image", { heroImage: null })],
      label: "Most Popular",
    });

    expect(result).toBeNull();
  });

  it("returns null when there are no articles", () => {
    expect(
      mapMostPopularContentPackage({ articles: [], label: "Most Popular" }),
    ).toBeNull();
  });
});
