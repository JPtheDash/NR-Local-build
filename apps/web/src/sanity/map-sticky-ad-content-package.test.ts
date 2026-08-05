import { describe, expect, it } from "vitest";

import { mapStickyAdContentPackage } from "./map-sticky-ad-content-package";

const IMAGE_REF = "image-abc123-800x600-jpg";

const validHeroImage = {
  alt: "Article image",
  image: {
    _type: "image" as const,
    asset: { _ref: IMAGE_REF, _type: "reference" as const },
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
  publicationDate = "2024-01-01",
  overrides: Record<string, unknown> = {},
) => ({
  _id: id,
  title: `Article ${id}`,
  slug: `article-${id}`,
  articleType: "article" as const,
  section: { slug: "news" },
  podcastSeries: null,
  summaryDek: null,
  mobileSummaryDek: null,
  publicationDate,
  heroImage: validHeroImage,
  byline: { authors: [validAuthor] },
  topics: [],
  ...overrides,
});

const validPackage = {
  _key: "pkg-1",
  _type: "stickyAdContentPackage" as const,
  internalLabel: "Test",
  sectionHeader: "Must Reads",
  articlesByTopic: [
    { articles: [makeArticle("1"), makeArticle("2"), makeArticle("3")] },
  ],
};

describe("mapStickyAdContentPackage", () => {
  it("returns null when sectionHeader is null", () => {
    expect(
      mapStickyAdContentPackage({ ...validPackage, sectionHeader: null }),
    ).toBeNull();
  });

  it("returns null when sectionHeader is an empty string", () => {
    expect(
      mapStickyAdContentPackage({ ...validPackage, sectionHeader: "" }),
    ).toBeNull();
  });

  it("returns null when articlesByTopic is null", () => {
    expect(
      mapStickyAdContentPackage({ ...validPackage, articlesByTopic: null }),
    ).toBeNull();
  });

  it("returns null when articlesByTopic is empty", () => {
    expect(
      mapStickyAdContentPackage({ ...validPackage, articlesByTopic: [] }),
    ).toBeNull();
  });

  it("returns null when all articles fail to map", () => {
    expect(
      mapStickyAdContentPackage({
        ...validPackage,
        articlesByTopic: [
          {
            articles: [
              makeArticle("1", "2024-01-01", {
                heroImage: { alt: null, image: null },
              }),
            ],
          },
        ],
      }),
    ).toBeNull();
  });

  it("maps label from sectionHeader", () => {
    const result = mapStickyAdContentPackage(validPackage);
    expect(result?.label).toBe("Must Reads");
  });

  it("maps article title, href, and id", () => {
    const result = mapStickyAdContentPackage(validPackage);
    expect(result?.items[0]).toMatchObject({
      id: "1",
      title: "Article 1",
      href: "/news/article-1",
    });
  });

  it("maps authors via mapAuthors", () => {
    const result = mapStickyAdContentPackage(validPackage);
    expect(result?.items[0]?.authors).toEqual([
      {
        _id: "author-1",
        name: "Jane Smith",
        href: "/authors/jane-smith",
        firstName: "Jane",
        lastName: "Smith",
      },
    ]);
  });

  it("filters out articles with no title", () => {
    const result = mapStickyAdContentPackage({
      ...validPackage,
      articlesByTopic: [
        {
          articles: [
            makeArticle("1", "2024-01-01", { title: null }),
            makeArticle("2"),
          ],
        },
      ],
    });
    expect(result?.items).toHaveLength(1);
    expect(result?.items[0]?.id).toBe("2");
  });

  it("filters out articles with no slug", () => {
    const result = mapStickyAdContentPackage({
      ...validPackage,
      articlesByTopic: [
        {
          articles: [
            makeArticle("1", "2024-01-01", { slug: null }),
            makeArticle("2"),
          ],
        },
      ],
    });
    expect(result?.items).toHaveLength(1);
    expect(result?.items[0]?.id).toBe("2");
  });

  it("filters out articles with no image", () => {
    const result = mapStickyAdContentPackage({
      ...validPackage,
      articlesByTopic: [
        {
          articles: [
            makeArticle("1", "2024-01-01", {
              heroImage: { alt: null, image: null },
            }),
            makeArticle("2"),
          ],
        },
      ],
    });
    expect(result?.items).toHaveLength(1);
    expect(result?.items[0]?.id).toBe("2");
  });

  it("maps all valid articles", () => {
    const result = mapStickyAdContentPackage(validPackage);
    expect(result?.items).toHaveLength(3);
  });

  it("deduplicates articles appearing in multiple topics", () => {
    const result = mapStickyAdContentPackage({
      ...validPackage,
      articlesByTopic: [
        { articles: [makeArticle("1"), makeArticle("2")] },
        { articles: [makeArticle("1"), makeArticle("3")] },
      ],
    });
    expect(result?.items).toHaveLength(3);
    expect(result?.items.map((i) => i.id)).toEqual(["1", "2", "3"]);
  });

  it("returns at most 15 articles", () => {
    const result = mapStickyAdContentPackage({
      ...validPackage,
      articlesByTopic: [
        {
          articles: Array.from({ length: 20 }, (_, i) =>
            makeArticle(String(i + 1)),
          ),
        },
      ],
    });
    expect(result?.items).toHaveLength(15);
  });

  it("sorts articles by publicationDate descending", () => {
    const result = mapStickyAdContentPackage({
      ...validPackage,
      articlesByTopic: [
        {
          articles: [
            makeArticle("old", "2023-01-01"),
            makeArticle("new", "2024-06-01"),
          ],
        },
        { articles: [makeArticle("mid", "2023-12-01")] },
      ],
    });
    expect(result?.items.map((i) => i.id)).toEqual(["new", "mid", "old"]);
  });
});
