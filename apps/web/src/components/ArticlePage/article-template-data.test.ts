import { describe, expect, it } from "vitest";

import type { ArticleTemplateArticle } from "./article-template-data";
import {
  mapArticleTags,
  mapPrimaryArticleAuthor,
  resolveArticlePresentation,
} from "./article-template-data";

type Authors = ArticleTemplateArticle["authors"];
type Tags = ArticleTemplateArticle["tags"];

const headshot = {
  _type: "image" as const,
  asset: { _ref: "image-abc-200x200-jpg", _type: "reference" as const },
};

const shortBio: NonNullable<Authors>[number]["shortBio"] = [
  {
    _type: "block",
    _key: "bio-1",
    style: "normal",
    markDefs: [],
    children: [
      { _type: "span", _key: "bio-1-span", marks: [], text: "A short bio." },
    ],
  },
];

describe("mapPrimaryArticleAuthor", () => {
  it("maps the headshot and short bio of the first author", () => {
    const authors: Authors = [
      {
        _id: "person-1",
        displayNameByline: "Jane Writer",
        firstName: "Jane",
        middleName: null,
        lastName: "Writer",
        slug: "jane-writer",
        headshot,
        shortBio,
      },
    ];

    const result = mapPrimaryArticleAuthor(authors);

    expect(result).toEqual({
      name: "Jane Writer",
      href: "/authors/jane-writer",
      firstName: "Jane",
      lastName: "Writer",
      image: headshot,
      bio: shortBio,
      id: "person-1",
    });
  });

  it("returns the first valid author when an earlier author is missing a slug", () => {
    const authors: Authors = [
      {
        _id: "person-invalid",
        displayNameByline: "No Slug",
        firstName: "No",
        middleName: null,
        lastName: "Slug",
        slug: null,
        headshot: null,
        shortBio: null,
      },
      {
        _id: "person-2",
        displayNameByline: "Valid Author",
        firstName: "Valid",
        middleName: null,
        lastName: "Author",
        slug: "valid-author",
        headshot,
        shortBio: null,
      },
    ];

    const result = mapPrimaryArticleAuthor(authors);

    expect(result?.name).toBe("Valid Author");
    expect(result?.href).toBe("/authors/valid-author");
  });

  it("omits the image when there is no headshot", () => {
    const authors: Authors = [
      {
        _id: "person-3",
        displayNameByline: "No Headshot",
        firstName: "No",
        middleName: null,
        lastName: "Headshot",
        slug: "no-headshot",
        headshot: null,
        shortBio,
      },
    ];

    const result = mapPrimaryArticleAuthor(authors);

    expect(result?.image).toBeUndefined();
  });

  it("omits the bio when the short bio is empty", () => {
    const authors: Authors = [
      {
        _id: "person-4",
        displayNameByline: "Empty Bio",
        firstName: "Empty",
        middleName: null,
        lastName: "Bio",
        slug: "empty-bio",
        headshot,
        shortBio: [],
      },
    ];

    const result = mapPrimaryArticleAuthor(authors);

    expect(result?.bio).toBeUndefined();
  });

  it("returns null when there are no authors", () => {
    expect(mapPrimaryArticleAuthor(null)).toBeNull();
  });
});

describe("mapArticleTags", () => {
  it("maps each tag's label and builds an href from its value", () => {
    const tags: Tags = [
      { label: "Election Integrity", value: "election-integrity" },
    ];

    expect(mapArticleTags(tags)).toEqual([
      {
        id: "election-integrity",
        label: "Election Integrity",
        href: "/tags/election-integrity",
      },
    ]);
  });

  it("omits a tag missing a label", () => {
    const tags: Tags = [{ label: null, value: "no-label" }];

    expect(mapArticleTags(tags)).toEqual([]);
  });

  it("omits a tag missing a value", () => {
    const tags: Tags = [{ label: "No Value", value: null }];

    expect(mapArticleTags(tags)).toEqual([]);
  });

  it("returns an empty array when there are no tags", () => {
    expect(mapArticleTags(null)).toEqual([]);
  });

  it("omits the NRPlus Member Articles tag", () => {
    const tags: Tags = [
      { label: "NRPLUS Member Articles", value: "nrplus-member-articles" },
    ];

    expect(mapArticleTags(tags)).toEqual([]);
  });
});

const articleFixture = (
  overrides: Partial<ArticleTemplateArticle> = {},
): ArticleTemplateArticle =>
  ({
    articleType: null,
    articleTemplate: null,
    heroStyle: null,
    heroImage: null,
    ...overrides,
  }) as ArticleTemplateArticle;

describe("resolveArticlePresentation", () => {
  it("forces the fast template for podcast articles", () => {
    expect(
      resolveArticlePresentation(articleFixture({ articleType: "podcast" })),
    ).toEqual({ template: "fast", navVariant: "overlay" });
  });

  it("forces the slow template and slow hero style for video articles", () => {
    expect(
      resolveArticlePresentation(
        articleFixture({ articleType: "video", heroStyle: "immersive" }),
      ),
    ).toEqual({
      template: "slow",
      navVariant: "overlay",
      heroStyle: "slow",
    });
  });

  it("uses the fast template by default for a standard article", () => {
    expect(resolveArticlePresentation(articleFixture())).toEqual({
      template: "fast",
      navVariant: "overlay",
      heroStyle: "slow",
    });
  });

  it("uses the immersive hero style and nav for a slow article with an immersive hero image", () => {
    expect(
      resolveArticlePresentation(
        articleFixture({
          articleTemplate: "slow",
          heroStyle: "immersive",
          heroImage: {
            alt: "",
            image: {
              _type: "image",
              asset: { _type: "reference", _ref: "image-abc-jpg" },
              hotspot: null,
              crop: null,
              dimensions: null,
              lqip: null,
            },
          },
        }),
      ),
    ).toEqual({
      template: "slow",
      navVariant: "immersive",
      heroStyle: "immersive",
    });
  });
});
