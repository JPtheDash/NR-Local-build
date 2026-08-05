import { describe, expect, it, vi } from "vitest";

import type { ImageProps } from "@/components/Image/Image";

import { mapAuthorContentPackage } from "./map-author-content-package";

vi.mock("@/sanity/image", () => ({
  sanityImageSourceToProps: (
    source: unknown,
    box: { width: number; height: number },
    alt: string,
  ) =>
    source && alt
      ? {
          alt,
          height: box.height,
          sizes: `${box.width}px`,
          src: `https://cdn.example/headshot-${box.width}x${box.height}.jpg`,
          width: box.width,
        }
      : undefined,
}));

const validHeroImage = {
  alt: "Article thumbnail",
  image: {
    _type: "image" as const,
    asset: { _ref: "image-abc123-800x600-jpg", _type: "reference" as const },
    lqip: null,
    hotspot: null,
    crop: null,
  },
};

type HeroImageFixture = typeof validHeroImage | null;

const buildImage = (
  heroImage: HeroImageFixture | undefined,
  box: { width: number; height: number },
): ImageProps | undefined =>
  heroImage?.image
    ? {
        alt: heroImage.alt ?? "",
        height: box.height,
        sizes: `${box.width}px`,
        src: `https://cdn.example/image-${box.width}x${box.height}.jpg`,
        width: box.width,
      }
    : undefined;

type MapperInput = Parameters<typeof mapAuthorContentPackage>[0];
type MapperLatestArticles = Parameters<typeof mapAuthorContentPackage>[1];
type MapperBuildImage = Parameters<typeof mapAuthorContentPackage>[2];

const makeArticle = (id: string, overrides: Record<string, unknown> = {}) => ({
  _id: id,
  title: `Article ${id}`,
  slug: `article-${id}`,
  articleType: "article",
  section: { slug: "politics" },
  podcastSeries: null,
  heroImage: validHeroImage,
  ...overrides,
});

const makeAuthor = (id: string, overrides: Record<string, unknown> = {}) => ({
  _id: id,
  firstName: "Jane",
  middleName: null,
  lastName: "Smith",
  displayNameByline: `Jane Smith ${id}`,
  slug: `jane-smith-${id}`,
  headshot: {
    _type: "image" as const,
    asset: { _id: "image-head-100x100-jpg" },
    hotspot: null,
    crop: null,
  },
  podcastSeries: { title: "The Editors", slug: "the-editors" },
  ...overrides,
});

const validPackage = {
  _key: "pkg-1",
  _type: "authorContentPackage" as const,
  internalLabel: "Test",
  sectionLabel: "Our Authors",
  featuredAuthorId: null,
  featuredAuthors: [makeAuthor("author-1"), makeAuthor("author-2")],
};

const latestArticles = {
  "author-1": [makeArticle("author-1-a"), makeArticle("author-1-b")],
  "author-2": [makeArticle("author-2-a"), makeArticle("author-2-b")],
};

const map = (input: unknown, articles: unknown = latestArticles) =>
  mapAuthorContentPackage(
    input as MapperInput,
    articles as MapperLatestArticles,
    buildImage as MapperBuildImage,
  );

describe("mapAuthorContentPackage", () => {
  it("maps a full package to author content package props", () => {
    const result = map(validPackage);

    expect(result).not.toBeNull();
    expect(result?.label).toBe("Our Authors");
    expect(result?.searchPath).toBe("/authors");
    expect(result?.authors).toHaveLength(2);
    expect(result?.authors[0]).toMatchObject({
      id: "author-1",
      name: "Jane Smith author-1",
      link: { href: "/authors/jane-smith-author-1" },
      podcast: {
        label: "The Editors",
        link: { href: "/podcasts/the-editors" },
      },
    });
    expect(result?.authors[0]?.image?.src).toContain("187x187");
  });

  it("maps latest articles with thumbnails and article links", () => {
    const result = map(validPackage);
    const articles = result?.authors[0]?.articles;

    expect(articles).toHaveLength(2);
    expect(articles?.[0]).toMatchObject({
      id: "author-1-a",
      title: "Article author-1-a",
      link: { href: "/politics/article-author-1-a" },
    });
    expect(articles?.[0]?.image?.src).toContain("80x80");
  });

  it("keeps an article without a hero image and omits its image", () => {
    const result = map(
      { ...validPackage, featuredAuthors: [makeAuthor("author-1")] },
      { "author-1": [makeArticle("no-image", { heroImage: null })] },
    );
    const article = result?.authors[0]?.articles[0];

    expect(article).toMatchObject({
      id: "no-image",
      title: "Article no-image",
      link: { href: "/politics/article-no-image" },
    });
    expect(article && "image" in article).toBe(false);
  });

  it("omits the podcast when the author hosts no podcast series", () => {
    const result = map({
      ...validPackage,
      featuredAuthors: [makeAuthor("author-1", { podcastSeries: null })],
    });

    expect(result?.authors[0]?.podcast).toBeUndefined();
  });

  it("leaves the avatar image undefined when the author has no headshot", () => {
    const result = map({
      ...validPackage,
      featuredAuthors: [makeAuthor("author-1", { headshot: null })],
    });

    expect(result?.authors[0]?.image).toBeUndefined();
    expect(result?.authors[0]?.name).toBe("Jane Smith author-1");
  });

  it("drops articles without a title, slug, or resolvable path", () => {
    const result = map(
      { ...validPackage, featuredAuthors: [makeAuthor("author-1")] },
      {
        "author-1": [
          makeArticle("kept"),
          makeArticle("no-title", { title: null }),
          makeArticle("no-slug", { slug: "" }),
          makeArticle("no-section", { section: null }),
        ],
      },
    );

    expect(result?.authors[0]?.articles.map((article) => article.id)).toEqual([
      "kept",
    ]);
  });

  it("leaves an author's articles empty when the window returned none", () => {
    const result = map(
      { ...validPackage, featuredAuthors: [makeAuthor("author-1")] },
      {},
    );

    expect(result?.authors[0]?.articles).toEqual([]);
    expect(result?.authors[0]?.name).toBe("Jane Smith author-1");
  });

  it("drops authors without a name or slug", () => {
    const result = map({
      ...validPackage,
      featuredAuthors: [
        makeAuthor("author-1"),
        makeAuthor("author-2", { displayNameByline: null }),
        makeAuthor("author-3", { slug: "" }),
      ],
    });

    expect(result?.authors.map((author) => author.id)).toEqual(["author-1"]);
  });

  it("drops duplicate authors, keeping the first occurrence", () => {
    const result = map({
      ...validPackage,
      featuredAuthorId: "author-2",
      featuredAuthors: [
        makeAuthor("author-1"),
        makeAuthor("author-1"),
        makeAuthor("author-2"),
      ],
    });

    expect(result?.authors.map((author) => author.id)).toEqual([
      "author-1",
      "author-2",
    ]);
    expect(result?.featuredAuthorIndex).toBe(1);
  });

  it("resolves the curated featured author to its index", () => {
    const result = map({ ...validPackage, featuredAuthorId: "author-2" });
    expect(result?.featuredAuthorIndex).toBe(1);
  });

  it("omits the featured author when none is set", () => {
    expect(map(validPackage)?.featuredAuthorIndex).toBeUndefined();
  });

  it("omits the featured author when it is not in the list", () => {
    const result = map({ ...validPackage, featuredAuthorId: "author-9" });
    expect(result?.featuredAuthorIndex).toBeUndefined();
  });

  it("returns null without a section label", () => {
    expect(map({ ...validPackage, sectionLabel: null })).toBeNull();
  });

  it("returns null when no authors survive mapping", () => {
    expect(map({ ...validPackage, featuredAuthors: null })).toBeNull();
    expect(
      map({
        ...validPackage,
        featuredAuthors: [makeAuthor("author-1", { slug: "" })],
      }),
    ).toBeNull();
  });
});
