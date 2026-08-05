import { beforeEach, describe, expect, it, vi } from "vitest";

import { fetchYourFeedPage } from "@/lib/content-list/your-feed-articles";
import type { ContentHit } from "@/lib/content-search/types";

const mockFetchLatestArticlesPage = vi.hoisted(() => vi.fn());
const mockFetchArticleHitsByIds = vi.hoisted(() => vi.fn());
const mockRecommendItemIds = vi.hoisted(() => vi.fn());
const mockRecommendNextItemIds = vi.hoisted(() => vi.fn());
const mockSearchItemIds = vi.hoisted(() => vi.fn());
const mockIsRecombeeConfigured = vi.hoisted(() => vi.fn());

vi.mock("@/lib/content-list/latest-articles", () => ({
  fetchLatestArticlesPage: mockFetchLatestArticlesPage,
}));

vi.mock("@/lib/content-list/articles-by-ids", () => ({
  fetchArticleHitsByIds: mockFetchArticleHitsByIds,
}));

vi.mock("@/lib/recombee/recommend", () => ({
  recommendItemIds: mockRecommendItemIds,
  recommendItemIdsToItem: vi.fn(),
  recommendNextItemIds: mockRecommendNextItemIds,
  searchItemIds: mockSearchItemIds,
}));

vi.mock("@/lib/recombee/client", () => ({
  isRecombeeConfigured: mockIsRecombeeConfigured,
}));

vi.mock("@/lib/recombee/recommended-articles", () => ({
  appendRecommId: (url: string, recommId: string) =>
    `${url}?recommId=${recommId}`,
}));

const hit = (id: string): ContentHit => ({
  objectID: id,
  title: `Article ${id}`,
  slug: id,
  href: `/article/${id}`,
  authors: [],
});

const latestPage = {
  hits: [hit("latest-1")],
  page: 0,
  nbPages: 2,
  nbHits: 41,
  hitsPerPage: 40,
};

const enabledFeedRecommendationsFlag = {
  enableRecombeeRecommendations: true,
  recombeeScenarioId: "my-feed",
  recombeeScenarioType: "items-to-user" as const,
};
// No saved type: legacy search flags must keep using the Search Items endpoint.
const enabledFeedSearchFlag = {
  enableRecombeeRecommendations: true,
  recombeeScenarioId: "your-feed-search",
  recombeeScenarioType: null,
};

beforeEach(() => {
  vi.clearAllMocks();
  mockIsRecombeeConfigured.mockReturnValue(true);
  mockFetchLatestArticlesPage.mockResolvedValue(latestPage);
});

describe("fetchYourFeedPage", () => {
  it("serves the latest list when the feed flag is disabled", async () => {
    const result = await fetchYourFeedPage({
      userId: "user-1",
      feedRecommendationsFlag: {
        enableRecombeeRecommendations: false,
        recombeeScenarioId: null,
        recombeeScenarioType: null,
      },
      feedSearchFlag: enabledFeedSearchFlag,
      query: "",
      page: 0,
      hitsPerPage: 40,
    });

    expect(result).toBe(latestPage);
    expect(mockRecommendItemIds).not.toHaveBeenCalled();
  });

  it("serves the latest list when Recombee is not configured", async () => {
    mockIsRecombeeConfigured.mockReturnValue(false);

    const result = await fetchYourFeedPage({
      userId: "user-1",
      feedRecommendationsFlag: enabledFeedRecommendationsFlag,
      feedSearchFlag: enabledFeedSearchFlag,
      query: "",
      page: 0,
      hitsPerPage: 40,
    });

    expect(result).toBe(latestPage);
    expect(mockRecommendItemIds).not.toHaveBeenCalled();
  });

  it("searches the dedicated Recombee scenario for a typed query", async () => {
    mockSearchItemIds.mockResolvedValue({
      recommId: "search-rec-1",
      ids: ["search-a", "search-b"],
    });
    mockFetchArticleHitsByIds.mockResolvedValue([
      hit("search-a"),
      hit("search-b"),
    ]);

    const result = await fetchYourFeedPage({
      userId: "user-1",
      feedRecommendationsFlag: enabledFeedRecommendationsFlag,
      feedSearchFlag: enabledFeedSearchFlag,
      query: "economy",
      page: 0,
      hitsPerPage: 2,
    });

    expect(mockSearchItemIds).toHaveBeenCalledWith({
      userId: "user-1",
      query: "economy",
      count: 2,
      scenario: "your-feed-search",
    });
    expect(mockRecommendItemIds).not.toHaveBeenCalled();
    expect(mockFetchLatestArticlesPage).not.toHaveBeenCalled();
    expect(result.hits.map((h) => h.href)).toEqual([
      "/article/search-a?recommId=search-rec-1",
      "/article/search-b?recommId=search-rec-1",
    ]);
  });

  it("serves matching latest articles when the search flag is disabled", async () => {
    const result = await fetchYourFeedPage({
      userId: "user-1",
      feedRecommendationsFlag: enabledFeedRecommendationsFlag,
      feedSearchFlag: {
        enableRecombeeRecommendations: false,
        recombeeScenarioId: "your-feed-search",
        recombeeScenarioType: null,
      },
      query: "economy",
      page: 0,
      hitsPerPage: 40,
    });

    expect(result).toBe(latestPage);
    expect(mockFetchLatestArticlesPage).toHaveBeenCalledWith({
      query: "economy",
      page: 0,
      hitsPerPage: 40,
    });
    expect(mockSearchItemIds).not.toHaveBeenCalled();
  });

  it("returns recommendation-ranked hits with recommId attribution", async () => {
    mockRecommendItemIds.mockResolvedValue({
      recommId: "rec-1",
      ids: ["a", "b"],
    });
    mockFetchArticleHitsByIds.mockResolvedValue([hit("a"), hit("b")]);

    const result = await fetchYourFeedPage({
      userId: "user-1",
      feedRecommendationsFlag: enabledFeedRecommendationsFlag,
      feedSearchFlag: enabledFeedSearchFlag,
      query: "",
      page: 0,
      hitsPerPage: 2,
    });

    expect(mockRecommendItemIds).toHaveBeenCalledWith({
      userId: "user-1",
      count: 2,
      scenario: "my-feed",
    });
    expect(result.hits.map((h) => h.href)).toEqual([
      "/article/a?recommId=rec-1",
      "/article/b?recommId=rec-1",
    ]);
    expect(result).toMatchObject({
      page: 0,
      nbPages: 2,
      hitsPerPage: 2,
      recommId: "rec-1",
    });
  });

  it("chains RecommendNextItems when paging with a recommId", async () => {
    mockRecommendNextItemIds.mockResolvedValue({
      recommId: "rec-2",
      ids: ["c"],
    });
    mockFetchArticleHitsByIds.mockResolvedValue([hit("c")]);

    const result = await fetchYourFeedPage({
      userId: "user-1",
      feedRecommendationsFlag: enabledFeedRecommendationsFlag,
      feedSearchFlag: enabledFeedSearchFlag,
      query: "economy",
      page: 1,
      hitsPerPage: 40,
      recommId: "search-rec-1",
    });

    expect(mockRecommendNextItemIds).toHaveBeenCalledWith({
      recommId: "search-rec-1",
      count: 40,
    });
    expect(mockSearchItemIds).not.toHaveBeenCalled();
    // A short page means Recombee ran out of items — this is the last page.
    expect(result.nbPages).toBe(2);
  });

  it("falls back to the latest list when Recombee returns no items", async () => {
    mockRecommendItemIds.mockResolvedValue({ recommId: "rec-1", ids: [] });

    const result = await fetchYourFeedPage({
      userId: "user-1",
      feedRecommendationsFlag: enabledFeedRecommendationsFlag,
      feedSearchFlag: enabledFeedSearchFlag,
      query: "",
      page: 0,
      hitsPerPage: 40,
    });

    expect(result).toBe(latestPage);
  });

  it("falls back to matching latest articles when Recombee search errors", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mockSearchItemIds.mockRejectedValue(new Error("recombee down"));

    const result = await fetchYourFeedPage({
      userId: "user-1",
      feedRecommendationsFlag: enabledFeedRecommendationsFlag,
      feedSearchFlag: enabledFeedSearchFlag,
      query: "economy",
      page: 0,
      hitsPerPage: 40,
    });

    expect(result).toBe(latestPage);
    expect(mockFetchLatestArticlesPage).toHaveBeenCalledWith({
      query: "economy",
      page: 0,
      hitsPerPage: 40,
    });
  });
});
