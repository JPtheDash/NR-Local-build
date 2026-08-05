import { cacheLife } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  getArticlePageRecommendationScenario,
  resolveArticlePageRecommendedArticles,
} from "@/lib/recombee/article-page-recommended-articles";

const mockRecommend = vi.hoisted(() => vi.fn());
const mockRecommendToItem = vi.hoisted(() => vi.fn());
const mockSearch = vi.hoisted(() => vi.fn());
const mockGetRecombeeUserId = vi.hoisted(() => vi.fn());
const mockHydrate = vi.hoisted(() => vi.fn());
const mockIsConfigured = vi.hoisted(() => vi.fn());

vi.mock("@/lib/recombee/recommend", () => ({
  recommendItemIds: mockRecommend,
  recommendItemIdsToItem: mockRecommendToItem,
  searchItemIds: mockSearch,
}));

vi.mock("@/lib/recombee/client", () => ({
  isRecombeeConfigured: mockIsConfigured,
}));

vi.mock("@/lib/recombee/recombee-user-id", () => ({
  getRecombeeUserId: mockGetRecombeeUserId,
}));

vi.mock("@/sanity/get-published-recommended-article", () => ({
  getPublishedRecommendedArticle: mockHydrate,
}));

vi.mock("@/sanity/image", () => ({
  sanityImageToProps: vi.fn().mockReturnValue({
    src: "/image.jpg",
    alt: "Sanity alt text",
    width: 160,
    height: 160,
  }),
}));

const mockCacheLife = vi.mocked(cacheLife);

const hydratedArticle = (id: string) => ({
  _id: id,
  title: `Article ${id}`,
  slug: id,
  articleType: "article",
  section: { slug: "politics" },
  podcastSeries: null,
  heroImage: null,
  byline: null,
});

beforeEach(() => {
  vi.clearAllMocks();
  mockIsConfigured.mockReturnValue(true);
  mockGetRecombeeUserId.mockResolvedValue("user-1");
  mockRecommend.mockResolvedValue({
    recommId: "rec-1",
    ids: ["article-2", "article-1"],
  });
  mockRecommendToItem.mockResolvedValue({
    recommId: "rec-1",
    ids: ["article-2", "article-1"],
  });
  mockHydrate.mockImplementation((id: string) =>
    Promise.resolve(hydratedArticle(id)),
  );
});

describe("getArticlePageRecommendationScenario", () => {
  it("returns the scenario only when recommendations are enabled", () => {
    expect(
      getArticlePageRecommendationScenario({
        enableRecombeeRecommendations: true,
        recombeeScenarioId: "fast-article",
        recombeeScenarioType: "items-to-item",
      }),
    ).toEqual({ id: "fast-article", type: "items-to-item" });
    expect(
      getArticlePageRecommendationScenario({
        enableRecombeeRecommendations: false,
        recombeeScenarioId: "fast-article",
        recombeeScenarioType: "items-to-item",
      }),
    ).toBeNull();
    expect(
      getArticlePageRecommendationScenario({
        enableRecombeeRecommendations: true,
        recombeeScenarioId: null,
        recombeeScenarioType: null,
      }),
    ).toBeNull();
    expect(getArticlePageRecommendationScenario(null)).toBeNull();
  });

  it("defaults flags saved without a type to items-to-user", () => {
    expect(
      getArticlePageRecommendationScenario({
        enableRecombeeRecommendations: true,
        recombeeScenarioId: "fast-article",
        recombeeScenarioType: null,
      }),
    ).toEqual({ id: "fast-article", type: "items-to-user" });
  });
});

describe("resolveArticlePageRecommendedArticles", () => {
  it("caches recommendation ids, then hydrates each id independently", async () => {
    await expect(
      resolveArticlePageRecommendedArticles(
        { id: "fast-article", type: "items-to-user" },
        "article-0",
      ),
    ).resolves.toEqual([
      {
        title: "Article article-2",
        href: "/politics/article-2?recommId=rec-1",
        image: { src: "/image.jpg", alt: "", width: 160, height: 160 },
        authors: [],
      },
      {
        title: "Article article-1",
        href: "/politics/article-1?recommId=rec-1",
        image: { src: "/image.jpg", alt: "", width: 160, height: 160 },
        authors: [],
      },
    ]);

    expect(mockCacheLife).toHaveBeenCalledWith("minutes");
    expect(mockRecommend).toHaveBeenCalledWith({
      userId: "user-1",
      scenario: "fast-article",
      count: 4,
    });
    expect(mockHydrate).toHaveBeenNthCalledWith(1, "article-2");
    expect(mockHydrate).toHaveBeenNthCalledWith(2, "article-1");
  });

  it("requests items-to-item scenarios with the article as context item", async () => {
    await resolveArticlePageRecommendedArticles(
      { id: "fast-article-item", type: "items-to-item" },
      "article-0",
    );

    expect(mockRecommendToItem).toHaveBeenCalledWith({
      itemId: "article-0",
      userId: "user-1",
      scenario: "fast-article-item",
      count: 4,
    });
    expect(mockRecommend).not.toHaveBeenCalled();
  });

  it("uses the published id as context item in draft preview", async () => {
    await resolveArticlePageRecommendedArticles(
      { id: "fast-article-item", type: "items-to-item" },
      "drafts.article-0",
    );

    expect(mockRecommendToItem).toHaveBeenCalledWith(
      expect.objectContaining({ itemId: "article-0" }),
    );
  });

  it("returns null without resolving the user when recommendations are unavailable", async () => {
    mockIsConfigured.mockReturnValue(false);

    await expect(
      resolveArticlePageRecommendedArticles(
        { id: "fast-article", type: "items-to-user" },
        "article-0",
      ),
    ).resolves.toBeNull();

    mockIsConfigured.mockReturnValue(true);
    await expect(
      resolveArticlePageRecommendedArticles(
        { id: " ", type: "items-to-user" },
        "article-0",
      ),
    ).resolves.toBeNull();

    expect(mockGetRecombeeUserId).not.toHaveBeenCalled();
    expect(mockRecommend).not.toHaveBeenCalled();
  });

  it("returns null when recommendation resolution fails", async () => {
    const error = new Error("Recombee unavailable");
    mockRecommend.mockRejectedValue(error);
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(
      resolveArticlePageRecommendedArticles(
        { id: "fast-article", type: "items-to-user" },
        "article-0",
      ),
    ).resolves.toBeNull();
    expect(consoleSpy).toHaveBeenCalledWith(
      "Article page recommendation resolution failed.",
      {
        scenario: { id: "fast-article", type: "items-to-user" },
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
      resolveArticlePageRecommendedArticles(
        { id: "fast-article", type: "items-to-user" },
        "article-0",
      ),
    ).rejects.toBe(hangingRejection);
    expect(consoleSpy).not.toHaveBeenCalled();

    consoleSpy.mockRestore();
  });
});
