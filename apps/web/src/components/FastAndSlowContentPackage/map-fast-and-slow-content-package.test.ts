import { describe, expect, it, vi } from "vitest";

import {
  mapCuratedRecommendedArticles,
  mapFastAndSlowContentPackage,
} from "@/components/FastAndSlowContentPackage/map-fast-and-slow-content-package";

vi.mock("@/sanity/image", () => {
  const builder = {
    width: () => builder,
    height: () => builder,
    fit: () => builder,
    auto: () => builder,
    url: () => "https://img/test.jpg",
  };
  return { urlFor: () => builder };
});

const article = (id: string) => ({
  _id: id,
  title: `Title ${id}`,
  slug: `slug-${id}`,
  articleType: "article",
  section: { slug: "politics" },
  podcastSeries: null,
  summaryDek: null,
  mobileSummaryDek: null,
  heroImage: {
    alt: `Alt ${id}`,
    image: {
      _type: "image",
      asset: { _ref: "image-1", _type: "reference" },
      hotspot: null,
      dimensions: null,
      lqip: null,
    },
  },
  byline: { authors: null },
  topics: null,
});

const asResult = (articles: ReturnType<typeof article>[]) =>
  articles as unknown as Parameters<typeof mapCuratedRecommendedArticles>[0];

describe("mapCuratedRecommendedArticles", () => {
  it("maps three valid articles to a recommended list", () => {
    const articles = mapCuratedRecommendedArticles(
      asResult([article("a"), article("b"), article("c")]),
    );

    expect(articles).toEqual([
      {
        title: "Title a",
        href: "/politics/slug-a",
        image: {
          alt: "Alt a",
          height: 160,
          sizes: "(max-width: 1024px) 50vw, 160px",
          src: "https://img/test.jpg",
          width: 160,
        },
        authors: [],
      },
      {
        title: "Title b",
        href: "/politics/slug-b",
        image: {
          alt: "Alt b",
          height: 160,
          sizes: "(max-width: 1024px) 50vw, 160px",
          src: "https://img/test.jpg",
          width: 160,
        },
        authors: [],
      },
      {
        title: "Title c",
        href: "/politics/slug-c",
        image: {
          alt: "Alt c",
          height: 160,
          sizes: "(max-width: 1024px) 50vw, 160px",
          src: "https://img/test.jpg",
          width: 160,
        },
        authors: [],
      },
    ]);
  });

  it("returns null when fewer than three valid articles are available", () => {
    const articles = mapCuratedRecommendedArticles(
      asResult([article("a"), article("b")]),
    );

    expect(articles).toBeNull();
  });
});

const magazineArchive = (id: string) => ({
  ...article(id),
  publicationDate: "2026-04-16T21:35:13.000Z",
});

const asPackage = (
  fields: Record<string, unknown>,
): Parameters<typeof mapFastAndSlowContentPackage>[0] =>
  ({
    _type: "fastSlowContentPackage",
    magazineArchives: [],
    magazineArticles: [],
    recommendedArticles: null,
    visibleCornerSectionRef: null,
    ...fields,
  }) as unknown as Parameters<typeof mapFastAndSlowContentPackage>[0];

const asCornerArticles = (articles: ReturnType<typeof article>[]) =>
  articles as unknown as Parameters<typeof mapFastAndSlowContentPackage>[1];

// One archive cover plus one archive article is the layout the package
// validates against; the corner column is what these tests vary.
const validLayout = {
  magazineArchives: [magazineArchive("issue")],
  magazineArticles: [article("mag")],
};

describe("mapFastAndSlowContentPackage", () => {
  it("takes the corner column from its own argument, not the package", () => {
    const props = mapFastAndSlowContentPackage(
      asPackage(validLayout),
      asCornerArticles([article("a"), article("b"), article("c")]),
    );

    expect(props?.cornerArticles?.map((item) => item.title)).toEqual([
      "Title a",
      "Title b",
      "Title c",
    ]);
  });

  it("omits the corner column when the section yielded no articles", () => {
    // The hidden or missing cornerSection path: no id, so no fetch, so [].
    const props = mapFastAndSlowContentPackage(
      asPackage(validLayout),
      asCornerArticles([]),
    );

    expect(props).not.toBeNull();
    expect(props?.cornerArticles).toBeUndefined();
  });

  it("omits the corner column when fewer than three articles are valid", () => {
    const props = mapFastAndSlowContentPackage(
      asPackage(validLayout),
      asCornerArticles([article("a"), article("b")]),
    );

    expect(props?.cornerArticles).toBeUndefined();
  });

  it("returns null when the archive layout is invalid", () => {
    const props = mapFastAndSlowContentPackage(
      asPackage({ magazineArchives: [magazineArchive("issue")] }),
      asCornerArticles([article("a"), article("b"), article("c")]),
    );

    expect(props).toBeNull();
  });
});
