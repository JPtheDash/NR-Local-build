import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  getSlowArticleYouMayAlsoLikeScenarios,
  resolveSlowArticleYouMayAlsoLike,
} from "@/lib/recombee/slow-article-you-may-also-like";

const mockFetchRecommendations = vi.hoisted(() => vi.fn());
const mockGetRecombeeUserId = vi.hoisted(() => vi.fn());

vi.mock("@/lib/recombee/high-density-recommendations", () => ({
  fetchHighDensityRecommendations: mockFetchRecommendations,
}));

vi.mock("@/lib/recombee/recombee-user-id", () => ({
  getRecombeeUserId: mockGetRecombeeUserId,
}));

const contentPackage = { label: "You may also like", columns: [] };

beforeEach(() => {
  vi.clearAllMocks();
  mockGetRecombeeUserId.mockResolvedValue("user-1");
  mockFetchRecommendations.mockResolvedValue(contentPackage);
});

describe("getSlowArticleYouMayAlsoLikeScenarios", () => {
  it("returns the scenarios only when recommendations are enabled", () => {
    expect(
      getSlowArticleYouMayAlsoLikeScenarios({
        enableRecombeeRecommendations: true,
        recombeeArticleScenarioId: "also-like-articles",
        recombeeVideoScenarioId: "also-like-video",
        recombeeScenarioType: "items-to-item",
      }),
    ).toEqual({
      articles: "also-like-articles",
      video: "also-like-video",
      type: "items-to-item",
    });
    expect(
      getSlowArticleYouMayAlsoLikeScenarios({
        enableRecombeeRecommendations: false,
        recombeeArticleScenarioId: "also-like-articles",
        recombeeVideoScenarioId: "also-like-video",
        recombeeScenarioType: "items-to-item",
      }),
    ).toBeNull();
    expect(
      getSlowArticleYouMayAlsoLikeScenarios({
        enableRecombeeRecommendations: true,
        recombeeArticleScenarioId: "also-like-articles",
        recombeeVideoScenarioId: null,
        recombeeScenarioType: "items-to-item",
      }),
    ).toBeNull();
    expect(getSlowArticleYouMayAlsoLikeScenarios(null)).toBeNull();
  });

  it("defaults flags saved without a type to items-to-user", () => {
    expect(
      getSlowArticleYouMayAlsoLikeScenarios({
        enableRecombeeRecommendations: true,
        recombeeArticleScenarioId: "also-like-articles",
        recombeeVideoScenarioId: "also-like-video",
        recombeeScenarioType: null,
      }),
    ).toEqual({
      articles: "also-like-articles",
      video: "also-like-video",
      type: "items-to-user",
    });
  });
});

describe("resolveSlowArticleYouMayAlsoLike", () => {
  it("requests items-to-item scenarios with the article as context item", async () => {
    await expect(
      resolveSlowArticleYouMayAlsoLike({
        scenarios: {
          articles: "also-like-articles",
          video: "also-like-video",
          type: "items-to-item",
        },
        articleId: "article-0",
        label: "You may also like",
      }),
    ).resolves.toEqual(contentPackage);

    expect(mockFetchRecommendations).toHaveBeenCalledWith({
      userId: "user-1",
      scenarios: { articles: "also-like-articles", video: "also-like-video" },
      label: "You may also like",
      contextItemId: "article-0",
      cacheTagStrategy: { kind: "user-content" },
    });
  });

  it("uses the published id as context item in draft preview", async () => {
    await resolveSlowArticleYouMayAlsoLike({
      scenarios: {
        articles: "also-like-articles",
        video: "also-like-video",
        type: "items-to-item",
      },
      articleId: "drafts.article-0",
      label: "You may also like",
    });

    expect(mockFetchRecommendations).toHaveBeenCalledWith(
      expect.objectContaining({ contextItemId: "article-0" }),
    );
  });

  it("requests items-to-user scenarios without a context item", async () => {
    await resolveSlowArticleYouMayAlsoLike({
      scenarios: {
        articles: "also-like-articles",
        video: "also-like-video",
        type: "items-to-user",
      },
      articleId: "article-0",
      label: "You may also like",
    });

    expect(mockFetchRecommendations).toHaveBeenCalledWith(
      expect.objectContaining({ contextItemId: undefined }),
    );
  });

  it("returns null without resolving the user for search-items scenarios", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(
      resolveSlowArticleYouMayAlsoLike({
        scenarios: {
          articles: "also-like-articles",
          video: "also-like-video",
          type: "search-items",
        },
        articleId: "article-0",
        label: "You may also like",
      }),
    ).resolves.toBeNull();

    expect(mockGetRecombeeUserId).not.toHaveBeenCalled();
    expect(mockFetchRecommendations).not.toHaveBeenCalled();
    expect(consoleSpy).toHaveBeenCalled();

    consoleSpy.mockRestore();
  });

  it("returns null when recommendation resolution fails", async () => {
    const error = new Error("Recombee unavailable");
    mockFetchRecommendations.mockRejectedValue(error);
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(
      resolveSlowArticleYouMayAlsoLike({
        scenarios: {
          articles: "also-like-articles",
          video: "also-like-video",
          type: "items-to-user",
        },
        articleId: "article-0",
        label: "You may also like",
      }),
    ).resolves.toBeNull();
    expect(consoleSpy).toHaveBeenCalledWith(
      "Slow article You May Also Like resolution failed.",
      {
        scenarios: {
          articles: "also-like-articles",
          video: "also-like-video",
          type: "items-to-user",
        },
        error,
      },
    );

    consoleSpy.mockRestore();
  });

  it("rethrows the prerender-abort rejection instead of logging it", async () => {
    const hangingRejection = Object.assign(
      new Error("During prerendering, `headers()` rejects."),
      { digest: "HANGING_PROMISE_REJECTION" },
    );
    mockGetRecombeeUserId.mockRejectedValue(hangingRejection);
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(
      resolveSlowArticleYouMayAlsoLike({
        scenarios: {
          articles: "also-like-articles",
          video: "also-like-video",
          type: "items-to-user",
        },
        articleId: "article-0",
        label: "You may also like",
      }),
    ).rejects.toBe(hangingRejection);
    expect(consoleSpy).not.toHaveBeenCalled();

    consoleSpy.mockRestore();
  });
});
