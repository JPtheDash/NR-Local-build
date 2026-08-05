import type { AccessLevel, Article, Person, Section } from "@nr/sanity/types";
import { createImageUrlBuilder } from "@sanity/image-url";
import { describe, expect, it } from "vitest";

import { buildArticleSync } from "./build-article-sync";

const imageUrlBuilder = createImageUrlBuilder({
  projectId: "project",
  dataset: "production",
});

const block = (text: string) => ({
  _type: "block" as const,
  _key: `${text}-key`,
  style: "normal" as const,
  markDefs: [],
  children: [{ _type: "span" as const, _key: `${text}-span`, text, marks: [] }],
});

const person: Person = {
  _id: "person-1",
  _type: "person",
  _createdAt: "2026-01-01T00:00:00.000Z",
  _updatedAt: "2026-01-01T00:00:00.000Z",
  _rev: "rev-1",
  firstName: "Jane",
  lastName: "Doe",
  displayNameByline: "Jane Doe",
  slug: { _type: "slug", current: "jane-doe" },
};

const accessLevel: AccessLevel = {
  _id: "access-level-1",
  _type: "accessLevel",
  _createdAt: "2026-01-01T00:00:00.000Z",
  _updatedAt: "2026-01-01T00:00:00.000Z",
  _rev: "rev-2",
  title: "Premium",
  entitlementCode: "dca",
};

const freeAccessLevel: AccessLevel = {
  ...accessLevel,
  _id: "access-level-2",
  title: "Free",
  entitlementCode: undefined,
};

const section: Section = {
  _id: "section-1",
  _type: "section",
  _createdAt: "2026-01-01T00:00:00.000Z",
  _updatedAt: "2026-01-01T00:00:00.000Z",
  _rev: "rev-5",
  title: "News",
  slug: { _type: "slug", current: "news" },
};

const article: Article = {
  _id: "article-1",
  _type: "article",
  _createdAt: "2026-06-10T08:00:00.000Z",
  _updatedAt: "2026-06-12T18:00:00.000Z",
  _rev: "rev-3",
  status: "published",
  articleType: "article",
  title: "Test article",
  slug: { _type: "slug", current: "test-article" },
  summaryDek: [block("Dek text")],
  extendedDek: [block("Extended dek text")],
  bodyCopy: [block("Body text")],
  whyThisMatters: [block("Why it matters")],
  byline: {
    _type: "bylineAuthors",
    authors: [{ _key: "author-1", _ref: "person-1", _type: "reference" }],
  },
  accessLevel: { _ref: "access-level-1", _type: "reference" },
  heroImage: {
    _type: "heroImage",
    image: {
      _type: "image",
      asset: { _ref: "image-abc123-800x600-jpg", _type: "reference" },
    },
    alt: "A hero image",
  },
  seoMetadata: {
    _type: "seoMetadata",
    title: "SEO title",
    description: "SEO description",
    noIndex: false,
  },
  topics: [{ _key: "topic-key", _ref: "topic-1", _type: "reference" }],
  section: { _ref: "section-1", _type: "reference" },
};

describe("buildArticleSync", () => {
  it("maps a fully populated raw article into the ArticleSync shape", () => {
    const personById = new Map([[person._id, person]]);
    const accessLevelById = new Map([[accessLevel._id, accessLevel]]);
    const sectionById = new Map([[section._id, section]]);

    const result = buildArticleSync(
      article,
      personById,
      accessLevelById,
      sectionById,
      new Map(),
      imageUrlBuilder,
    );

    expect(result.title).toBe("Test article");
    expect(result.slug).toBe("test-article");
    expect(result.summaryDek).toBe("Dek text");
    expect(result.extendedDek).toBe("Extended dek text");
    expect(result.bodyText).toBe("Body text");
    expect(result.whyThisMatters).toBe("Why it matters");
    expect(result.sectionId).toBe("section-1");
    expect(result.sectionSlug).toBe("news");
    expect(result.podcastSeriesSlug).toBeNull();
    expect(result.topicIds).toEqual(["topic-1"]);
    expect(result.authorIds).toEqual(["person-1"]);
    expect(result.authorNameParts).toEqual([
      {
        displayNameByline: "Jane Doe",
        firstName: "Jane",
        middleName: null,
        lastName: "Doe",
      },
    ]);
    expect(result.accessLevel).toBe("Premium");
    expect(result.entitlementCode).toBe("dca");
    expect(result.isPaidContent).toBe(true);
    expect(result.heroImageRef).toBe("image-abc123-800x600-jpg");
    expect(result.heroImageAlt).toBe("A hero image");
    expect(result.imageUrl).toContain("abc123-800x600.jpg");
    expect(result.seoTitle).toBe("SEO title");
    expect(result.seoDescription).toBe("SEO description");
    expect(result.noIndex).toBe(false);
    expect(result.status).toBe("published");
    expect(result.createdAt).toBe(article._createdAt);
    expect(result.updatedAt).toBe(article._updatedAt);
  });

  it("treats an access level with no entitlement code as not paid", () => {
    const result = buildArticleSync(
      {
        ...article,
        accessLevel: { _ref: "access-level-2", _type: "reference" },
      },
      new Map(),
      new Map([[freeAccessLevel._id, freeAccessLevel]]),
      new Map(),
      new Map(),
      imageUrlBuilder,
    );

    expect(result.accessLevel).toBe("Free");
    expect(result.isPaidContent).toBe(false);
  });

  it("nulls out reference-derived fields when nothing resolves", () => {
    const bareArticle: Article = {
      _id: "article-2",
      _type: "article",
      _createdAt: "2026-06-10T08:00:00.000Z",
      _updatedAt: "2026-06-12T18:00:00.000Z",
      _rev: "rev-4",
    };

    const result = buildArticleSync(
      bareArticle,
      new Map(),
      new Map(),
      new Map(),
      new Map(),
      imageUrlBuilder,
    );

    expect(result.title).toBeNull();
    expect(result.slug).toBeNull();
    expect(result.summaryDek).toBe("");
    expect(result.bodyText).toBe("");
    expect(result.sectionId).toBeNull();
    expect(result.sectionSlug).toBeNull();
    expect(result.podcastSeriesSlug).toBeNull();
    expect(result.topicIds).toBeNull();
    expect(result.authorIds).toBeNull();
    expect(result.authorNameParts).toEqual([]);
    expect(result.accessLevel).toBeNull();
    expect(result.entitlementCode).toBeNull();
    expect(result.isPaidContent).toBe(false);
    expect(result.imageUrl).toBeNull();
    expect(result.heroImageRef).toBeNull();
  });
});
