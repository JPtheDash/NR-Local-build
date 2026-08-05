import { describe, expect, it } from "vitest";

import type { ArticleRecord } from "@nr/algolia/article-record";

import { mapArticleRecordToContentHit } from "@/lib/content-search/algolia-search-client";
import type { SearchAuthorLookup } from "@/lib/content-search/fetch-author-lookup";

const articleRecord = (overrides: Partial<ArticleRecord>): ArticleRecord => ({
  objectID: "article-1",
  title: "Article One",
  slug: "article-one",
  dek: null,
  extendedDek: null,
  whyThisMatters: null,
  body: null,
  seoTitle: null,
  seoDescription: null,
  sectionId: null,
  sectionSlug: "politics",
  podcastSeriesSlug: null,
  topicIds: [],
  tags: [],
  authorIds: ["person-1"],
  authors: ["Jane Smith"],
  customByline: null,
  articleType: null,
  featuredVideo: null,
  featuredPodcast: null,
  thinkpiece: false,
  isForFastTrack: false,
  isArchivalContent: false,
  accessLevel: null,
  entitlementCode: null,
  heroImage: null,
  heroImageAlt: null,
  magazineIssueOrder: null,
  magazineStartPage: null,
  publicationDate: null,
  publicationTimestamp: 0,
  createdAt: null,
  createdAtTimestamp: 0,
  updatedAt: null,
  updatedAtTimestamp: 0,
  scheduledPublishAtTimestamp: null,
  breakingNewsUntilTimestamp: null,
  ...overrides,
});

const noAuthors = new Map<string, SearchAuthorLookup>();

describe("mapArticleRecordToContentHit", () => {
  it("carries the record's slug onto the produced ContentHit", () => {
    const hit = mapArticleRecordToContentHit(articleRecord({}), noAuthors);

    expect(hit?.slug).toBe("article-one");
  });

  it("falls back to the record's own author name when hydration has no match", () => {
    const hit = mapArticleRecordToContentHit(articleRecord({}), noAuthors);

    expect(hit?.authors).toEqual([{ _id: "person-1", name: "Jane Smith" }]);
  });

  it("prefers the hydrated name and bio link over the stale record name", () => {
    const authorsById = new Map<string, SearchAuthorLookup>([
      [
        "person-1",
        {
          _id: "person-1",
          name: "Jane A. Smith",
          href: "/author/jane-a-smith",
          firstName: "Jane",
          lastName: "Smith",
        },
      ],
    ]);

    const hit = mapArticleRecordToContentHit(articleRecord({}), authorsById);

    expect(hit?.authors).toEqual([
      { _id: "person-1", name: "Jane A. Smith", href: "/author/jane-a-smith" },
    ]);
  });

  it("returns null when the record has no title or slug", () => {
    expect(
      mapArticleRecordToContentHit(articleRecord({ title: null }), noAuthors),
    ).toBeNull();
  });

  it("defaults to no authors when the index hasn't retrieved that attribute", () => {
    // Simulates an Algolia response whose attributesToRetrieve settings
    // haven't been (re)configured for these fields yet.
    const record = articleRecord({ authorIds: undefined, authors: undefined });

    expect(mapArticleRecordToContentHit(record, noAuthors)?.authors).toEqual(
      [],
    );
  });
});
