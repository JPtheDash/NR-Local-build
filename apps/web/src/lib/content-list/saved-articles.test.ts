import { beforeEach, describe, expect, it, vi } from "vitest";

import { fetchSavedArticlesPage } from "@/lib/content-list/saved-articles";
import type { ContentHit } from "@/lib/content-search/types";

const mockListByUserAndType = vi.hoisted(() => vi.fn());
const mockCountByUserAndType = vi.hoisted(() => vi.fn());
const mockDeleteByUserAndTargetIds = vi.hoisted(() => vi.fn());
const mockFetchArticleHitsByIds = vi.hoisted(() => vi.fn());
const mockInvalidateFollowState = vi.hoisted(() => vi.fn());
const mockAfter = vi.hoisted(() => vi.fn());

vi.mock("@/env", () => ({
  env: { DATABASE_URL: "postgres://localhost/test" },
}));

vi.mock("@/lib/db/store", () => ({
  dbStore: {
    follows: {
      listByUserAndType: mockListByUserAndType,
      countByUserAndType: mockCountByUserAndType,
      deleteByUserAndTargetIds: mockDeleteByUserAndTargetIds,
    },
  },
}));

vi.mock("@/lib/follows/state", () => ({
  invalidateFollowState: mockInvalidateFollowState,
}));

vi.mock("@/lib/content-list/articles-by-ids", () => ({
  fetchArticleHitsByIds: mockFetchArticleHitsByIds,
}));

vi.mock("next/server", () => ({ after: mockAfter }));

const hit = (id: string): ContentHit => ({
  objectID: id,
  title: `Article ${id}`,
  slug: id,
  href: `/article/${id}`,
  authors: [],
});

const follow = (id: string, iso: string) => ({
  targetId: id,
  createdAt: new Date(iso),
});

beforeEach(() => {
  vi.clearAllMocks();
  mockCountByUserAndType.mockResolvedValue(0);
});

describe("fetchSavedArticlesPage", () => {
  it("pages in the database and hydrates only the requested page", async () => {
    mockListByUserAndType.mockResolvedValue([
      follow("a", "2026-07-14T12:00:00Z"),
      follow("b", "2026-07-13T12:00:00Z"),
    ]);
    mockCountByUserAndType.mockResolvedValue(3);
    mockFetchArticleHitsByIds.mockResolvedValue([hit("a"), hit("b")]);

    const result = await fetchSavedArticlesPage({
      userId: "user-1",
      query: "",
      page: 0,
      hitsPerPage: 2,
    });

    expect(mockListByUserAndType).toHaveBeenCalledWith(
      "user-1",
      "article",
      2,
      0,
    );
    expect(mockFetchArticleHitsByIds).toHaveBeenCalledWith({
      ids: ["a", "b"],
    });
    expect(result.hits).toEqual([
      { ...hit("a"), savedAt: "2026-07-14T12:00:00.000Z" },
      { ...hit("b"), savedAt: "2026-07-13T12:00:00.000Z" },
    ]);
    expect(result).toMatchObject({
      page: 0,
      nbPages: 2,
      nbHits: 3,
      hitsPerPage: 2,
    });
    expect(mockAfter).not.toHaveBeenCalled();
  });

  it("serves the second page from a database offset", async () => {
    mockListByUserAndType.mockResolvedValue([
      follow("c", "2026-07-12T12:00:00Z"),
    ]);
    mockCountByUserAndType.mockResolvedValue(3);
    mockFetchArticleHitsByIds.mockResolvedValue([hit("c")]);

    const result = await fetchSavedArticlesPage({
      userId: "user-1",
      query: "",
      page: 1,
      hitsPerPage: 2,
    });

    expect(mockListByUserAndType).toHaveBeenCalledWith(
      "user-1",
      "article",
      2,
      2,
    );
    expect(result.hits).toEqual([
      { ...hit("c"), savedAt: "2026-07-12T12:00:00.000Z" },
    ]);
  });

  it("prunes saved ids that no longer resolve to an article", async () => {
    mockListByUserAndType.mockResolvedValue([
      follow("a", "2026-07-14T12:00:00Z"),
      follow("gone", "2026-07-13T12:00:00Z"),
    ]);
    mockCountByUserAndType.mockResolvedValue(2);
    mockFetchArticleHitsByIds.mockResolvedValue([hit("a")]);

    await fetchSavedArticlesPage({
      userId: "user-1",
      query: "",
      page: 0,
      hitsPerPage: 2,
    });

    expect(mockAfter).toHaveBeenCalledTimes(1);
    const deferred = mockAfter.mock.calls[0]?.[0] as () => Promise<void>;
    await deferred();
    expect(mockDeleteByUserAndTargetIds).toHaveBeenCalledWith(
      "user-1",
      "article",
      ["gone"],
    );
    expect(mockInvalidateFollowState).toHaveBeenCalledWith("user-1");
  });

  it("filters across the whole saved set when searching, then pages", async () => {
    mockListByUserAndType.mockResolvedValue([
      follow("a", "2026-07-14T12:00:00Z"),
      follow("b", "2026-07-13T12:00:00Z"),
      follow("c", "2026-07-12T12:00:00Z"),
    ]);
    mockFetchArticleHitsByIds.mockResolvedValue([hit("a"), hit("c")]);

    const result = await fetchSavedArticlesPage({
      userId: "user-1",
      query: "iran",
      page: 0,
      hitsPerPage: 1,
    });

    expect(mockListByUserAndType).toHaveBeenCalledWith(
      "user-1",
      "article",
      2000,
    );
    expect(mockFetchArticleHitsByIds).toHaveBeenCalledWith({
      ids: ["a", "b", "c"],
      query: "iran",
    });
    expect(result.hits).toEqual([
      { ...hit("a"), savedAt: "2026-07-14T12:00:00.000Z" },
    ]);
    expect(result).toMatchObject({ nbHits: 2, nbPages: 2 });
    expect(mockAfter).not.toHaveBeenCalled();
  });

  it("returns an empty first page for a user with no saved articles", async () => {
    mockListByUserAndType.mockResolvedValue([]);
    mockFetchArticleHitsByIds.mockResolvedValue([]);

    const result = await fetchSavedArticlesPage({
      userId: "user-1",
      query: "",
      page: 0,
      hitsPerPage: 40,
    });

    expect(result).toMatchObject({
      hits: [],
      page: 0,
      nbPages: 1,
      nbHits: 0,
    });
  });
});
