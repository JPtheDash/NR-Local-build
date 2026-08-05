import { ARTICLE_SYNC_QUERY } from "@nr/sanity/queries";
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { POST } from "./route";

const mockIndexArticle = vi.hoisted(() => vi.fn());
const mockDeleteArticle = vi.hoisted(() => vi.fn());
const mockFetch = vi.hoisted(() => vi.fn());
const mockEnv = vi.hoisted(() => {
  const env: Record<string, string | undefined> = {
    CDP_CONTENT_RELAY_SECRET: "relay-secret",
  };
  return { env };
});

vi.mock("@nr/algolia/writes", () => ({
  indexArticle: mockIndexArticle,
  deleteArticle: mockDeleteArticle,
}));
vi.mock("@/env", () => mockEnv);
vi.mock("@/sanity/sync-client", () => ({
  getSyncClient: () => ({ fetch: mockFetch }),
}));
vi.mock("next/cache", () => ({
  cacheTag: vi.fn(),
  cacheLife: vi.fn(),
  revalidateTag: vi.fn(),
}));

const validHeaders = { "x-cdp-secret": "relay-secret" };

const searchableArticle = {
  _id: "article-1",
  _createdAt: "2026-06-10T08:00:00.000Z",
  _updatedAt: "2026-06-12T18:00:00.000Z",
  title: "Test article",
  slug: "test-article",
  summaryDek: "Dek",
  extendedDek: "",
  bodyText: "Body",
  whyThisMatters: "",
  sectionId: "section-1",
  sectionSlug: "politics",
  podcastSeriesSlug: null,
  topicIds: ["topic-1"],
  authorIds: ["author-1"],
  authorNameParts: [{ displayNameByline: "Jane Doe" }],
  customByline: null,
  articleType: "article",
  featuredVideoUrl: null,
  featuredPodcast: null,
  thinkpiece: false,
  isForFastTrack: false,
  isArchivalContent: false,
  accessLevel: null,
  entitlementCode: null,
  imageUrl: null,
  heroImageAlt: "",
  magazineIssueOrder: null,
  magazineStartPage: null,
  publicationDate: "2026-06-01T12:00:00.000Z",
  createdAt: "2026-06-10T08:00:00.000Z",
  updatedAt: "2026-06-12T18:00:00.000Z",
  scheduledPublishAt: null,
  breakingNewsUntil: null,
  seoTitle: "",
  seoDescription: "",
  noIndex: false,
  status: "published",
};

const deliver = (
  body: unknown,
  headers: Record<string, string> = validHeaders,
) =>
  POST(
    new NextRequest("https://example.com/api/algolia-sync/articles", {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    }),
  );

beforeEach(() => {
  mockIndexArticle.mockReset();
  mockDeleteArticle.mockReset();
  mockFetch.mockReset();
  mockFetch.mockResolvedValue(searchableArticle);
  mockEnv.env.CDP_CONTENT_RELAY_SECRET = "relay-secret";
  mockEnv.env.ALGOLIA_APP_ID = "app-id";
  mockEnv.env.ALGOLIA_WRITE_KEY = "write-key";
  mockEnv.env.NEXT_PUBLIC_SANITY_DATASET = "development";
});

describe("POST /api/algolia-sync/articles", () => {
  it("rejects an invalid envelope with 400", async () => {
    const response = await deliver({ type: "track", event: "Nope" });

    expect(response.status).toBe(400);
    expect(mockIndexArticle).not.toHaveBeenCalled();
  });

  it("returns 401 when the secret is wrong", async () => {
    const response = await deliver(
      {
        type: "track",
        event: "Article Changed",
        properties: {
          articleId: "article-1",
          operation: "upsert",
          updatedAt: "2026-06-12T18:00:00.000Z",
        },
      },
      { "x-cdp-secret": "wrong" },
    );

    expect(response.status).toBe(401);
    expect(mockIndexArticle).not.toHaveBeenCalled();
  });

  it("ignores draft article ids", async () => {
    const response = await deliver({
      type: "track",
      event: "Article Changed",
      properties: {
        articleId: "drafts.article-1",
        operation: "upsert",
        updatedAt: "2026-06-12T18:00:00.000Z",
      },
    });

    expect(await response.json()).toEqual({ message: "Ignored" });
    expect(mockIndexArticle).not.toHaveBeenCalled();
  });

  it("syncs a searchable article to Algolia", async () => {
    const response = await deliver({
      type: "track",
      event: "Article Changed",
      properties: {
        articleId: "article-1",
        operation: "upsert",
        updatedAt: "2026-06-12T18:00:00.000Z",
      },
    });

    expect(response.status).toBe(200);
    expect(mockFetch).toHaveBeenCalledWith(ARTICLE_SYNC_QUERY, {
      id: "article-1",
    });
    expect(mockIndexArticle).toHaveBeenCalledWith(
      expect.objectContaining({ objectID: "article-1", title: "Test article" }),
      "development",
    );
  });

  it("deletes from Algolia on delete without fetching", async () => {
    const response = await deliver({
      type: "track",
      event: "Article Changed",
      properties: {
        articleId: "article-1",
        operation: "delete",
        updatedAt: "2026-06-12T18:00:00.000Z",
      },
    });

    expect(response.status).toBe(200);
    expect(mockDeleteArticle).toHaveBeenCalledWith("article-1", "development");
    expect(mockFetch).not.toHaveBeenCalled();
    expect(mockIndexArticle).not.toHaveBeenCalled();
  });

  it("busts the shared content cache tag on delete", async () => {
    const { revalidateTag } = await import("next/cache");

    await deliver({
      type: "track",
      event: "Article Changed",
      properties: {
        articleId: "article-1",
        operation: "delete",
        updatedAt: "2026-06-12T18:00:00.000Z",
      },
    });

    expect(revalidateTag).toHaveBeenCalledWith(
      "cdp-content-updated:article-1",
      {
        expire: 0,
      },
    );
  });

  it("ignores a Content Changed event for a non-article content type", async () => {
    const response = await deliver({
      type: "track",
      event: "Content Changed",
      properties: {
        id: "person-1",
        cmsContentType: "person",
        operation: "upsert",
        updatedAt: "2026-06-12T18:00:00.000Z",
      },
    });

    expect(await response.json()).toEqual({ message: "Ignored" });
    expect(mockIndexArticle).not.toHaveBeenCalled();
  });

  it("removes non-searchable articles from Algolia", async () => {
    mockFetch.mockResolvedValue({ ...searchableArticle, noIndex: true });

    const response = await deliver({
      type: "track",
      event: "Article Changed",
      properties: {
        articleId: "article-1",
        operation: "upsert",
        updatedAt: "2026-06-12T18:00:00.000Z",
      },
    });

    expect(await response.json()).toEqual({
      message: "Removed",
      articleId: "article-1",
    });
    expect(mockDeleteArticle).toHaveBeenCalledWith("article-1", "development");
    expect(mockIndexArticle).not.toHaveBeenCalled();
  });
});
