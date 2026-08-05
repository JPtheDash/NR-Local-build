import { tmpdir } from "node:os";
import path from "node:path";

import { mapArticle } from "@nr/algolia/map-article";
import { replaceAllArticles } from "@nr/algolia/writes";
import type { Article, Section } from "@nr/sanity/types";
import { createImageUrlBuilder } from "@sanity/image-url";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { buildArticleSync } from "./build-article-sync";
import { runReindexArticles } from "./run-reindex-articles";

const { mockCleanup, mockReadNdjsonFile } = vi.hoisted(() => ({
  mockCleanup: vi.fn(),
  mockReadNdjsonFile: vi.fn(),
}));

vi.mock("@nr/sanity/sync-client", () => ({ createSyncClient: () => ({}) }));
vi.mock("./export-article-dataset", () => ({
  exportArticleDataset: vi.fn(() =>
    Promise.resolve({
      ndjsonPath: path.join(tmpdir(), "algolia-scripts-test-data.ndjson"),
      cleanup: mockCleanup,
    }),
  ),
}));
vi.mock("./read-ndjson-file", () => ({ readNdjsonFile: mockReadNdjsonFile }));
vi.mock("@nr/algolia/writes", () => ({ replaceAllArticles: vi.fn() }));

const rawSection: Section = {
  _id: "section-1",
  _type: "section",
  _createdAt: "2026-01-01T00:00:00.000Z",
  _updatedAt: "2026-01-01T00:00:00.000Z",
  _rev: "rev-section-1",
  title: "News",
  slug: { _type: "slug", current: "news" },
};

const rawArticle: Article = {
  _id: "article-1",
  _type: "article",
  _createdAt: "2026-06-10T08:00:00.000Z",
  _updatedAt: "2026-06-12T18:00:00.000Z",
  _rev: "rev-1",
  status: "published",
  title: "Test article",
  slug: { _type: "slug", current: "test-article" },
  section: { _ref: "section-1", _type: "reference" },
};

const rawArticleNoIndex: Article = {
  ...rawArticle,
  _id: "article-2",
  seoMetadata: { _type: "seoMetadata", noIndex: true },
};

const imageUrlBuilder = createImageUrlBuilder({
  projectId: "project",
  dataset: "production",
});

describe("runReindexArticles", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("exports articles, filters searchable ones, and replaces the index", async () => {
    mockReadNdjsonFile.mockImplementation(function* () {
      yield rawArticle;
      yield rawArticleNoIndex;
      yield rawSection;
    });
    vi.mocked(replaceAllArticles).mockResolvedValue({
      copyOperationResponse: { taskID: 1, updatedAt: "" },
      batchResponses: [],
    });

    const result = await runReindexArticles({
      projectId: "project",
      dataset: "production",
      token: "token",
    });

    const expectedRecord = mapArticle(
      buildArticleSync(
        rawArticle,
        new Map(),
        new Map(),
        new Map([[rawSection._id, rawSection]]),
        new Map(),
        imageUrlBuilder,
      ),
    );

    expect(replaceAllArticles).toHaveBeenCalledWith(
      [expectedRecord],
      "production",
    );
    expect(mockCleanup).toHaveBeenCalledTimes(1);
    expect(result).toEqual({
      indexName: "production_articles",
      fetchedCount: 2,
      indexedCount: 1,
    });
  });

  it("propagates failures from replaceAllArticles", async () => {
    mockReadNdjsonFile.mockImplementation(function* () {
      yield rawArticle;
    });
    vi.mocked(replaceAllArticles).mockRejectedValue(new Error("Algolia error"));

    await expect(
      runReindexArticles({
        projectId: "project",
        dataset: "production",
        token: "token",
      }),
    ).rejects.toThrow("Algolia error");

    expect(mockCleanup).toHaveBeenCalledTimes(1);
  });
});
