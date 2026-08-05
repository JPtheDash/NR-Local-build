import { cacheLife, cacheTag } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { fetchHighDensityRecommendations } from "@/lib/recombee/high-density-recommendations";
import { highDensityRecommendationsContentCacheTag } from "@/lib/recombee/high-density-recommendations-cache";

const mockRecommend = vi.hoisted(() => vi.fn());
const mockHydrate = vi.hoisted(() => vi.fn());
const mockMap = vi.hoisted(() => vi.fn());
const mockIsConfigured = vi.hoisted(() => vi.fn());
const mockClient = vi.hoisted(() => ({}));

vi.mock("@nr/recombee/recommend-high-density-item-ids", () => ({
  recommendHighDensityItemIds: mockRecommend,
}));

vi.mock("@/lib/recombee/client", () => ({
  getRecombeeClient: () => mockClient,
  isRecombeeConfigured: mockIsConfigured,
}));

vi.mock("@/sanity/get-published-recommended-article", () => ({
  getPublishedRecommendedArticle: mockHydrate,
}));

vi.mock("@/sanity/map-recommended-high-density-content-package", () => ({
  mapRecommendedHighDensityContentPackage: mockMap,
}));

const mockCacheLife = vi.mocked(cacheLife);
const mockCacheTag = vi.mocked(cacheTag);

const options = {
  userId: "user-1",
  scenarios: { articles: "also-like-articles", video: "also-like-video" },
  label: "You May Also Like",
  contextItemId: "current-article",
  cacheTagStrategy: { kind: "user-content" },
} as const;

const recommendations = {
  articleIds: ["article-2", "article-1"],
  articleRecommId: "articles-rec",
  videoId: "video-1",
  videoRecommId: "video-rec",
};

beforeEach(() => {
  vi.clearAllMocks();
  mockIsConfigured.mockReturnValue(true);
  mockRecommend.mockResolvedValue(recommendations);
  mockHydrate.mockImplementation((id: string) => Promise.resolve({ _id: id }));
  mockMap.mockReturnValue({ label: options.label, columns: [] });
});

describe("fetchHighDensityRecommendations", () => {
  it("caches recommendation ids, then hydrates each id independently", async () => {
    await fetchHighDensityRecommendations(options);

    expect(mockCacheLife).toHaveBeenCalledWith({
      stale: 300,
      revalidate: 3600,
      expire: 3600,
    });
    expect(mockRecommend).toHaveBeenCalledWith({
      client: mockClient,
      userId: "user-1",
      scenarios: options.scenarios,
      contextItemId: "current-article",
    });
    expect(mockHydrate).toHaveBeenNthCalledWith(1, "article-2");
    expect(mockHydrate).toHaveBeenNthCalledWith(2, "article-1");
    expect(mockHydrate).toHaveBeenNthCalledWith(3, "video-1");
    expect(mockCacheTag).toHaveBeenCalledWith(
      highDensityRecommendationsContentCacheTag("user-1", "article-2"),
      highDensityRecommendationsContentCacheTag("user-1", "article-1"),
      highDensityRecommendationsContentCacheTag("user-1", "video-1"),
    );
    expect(mockMap).toHaveBeenCalledWith({
      articleRecommId: "articles-rec",
      articles: [{ _id: "article-2" }, { _id: "article-1" }],
      label: "You May Also Like",
      video: { _id: "video-1" },
      videoRecommId: "video-rec",
    });
  });

  it("withholds recommIds from the mapper when includeRecommIds is false", async () => {
    await fetchHighDensityRecommendations({
      ...options,
      includeRecommIds: false,
    });

    expect(mockMap).toHaveBeenCalledWith({
      articleRecommId: null,
      articles: [{ _id: "article-2" }, { _id: "article-1" }],
      label: "You May Also Like",
      video: { _id: "video-1" },
      videoRecommId: null,
    });
  });

  it("uses only a caller-supplied cache tag when provided", async () => {
    await fetchHighDensityRecommendations({
      ...options,
      cacheTagStrategy: {
        kind: "tag",
        tag: "high-density:also-like",
      },
    });

    expect(mockCacheTag).toHaveBeenCalledExactlyOnceWith(
      "high-density:also-like",
    );
  });

  it("does not call Recombee when configuration or scenarios are missing", async () => {
    mockIsConfigured.mockReturnValue(false);
    await expect(fetchHighDensityRecommendations(options)).resolves.toBeNull();

    mockIsConfigured.mockReturnValue(true);
    await expect(
      fetchHighDensityRecommendations({
        ...options,
        scenarios: { articles: "", video: "video" },
      }),
    ).resolves.toBeNull();
    await expect(
      fetchHighDensityRecommendations({
        ...options,
        cacheTagStrategy: { kind: "tag", tag: " " },
      }),
    ).resolves.toBeNull();

    expect(mockRecommend).not.toHaveBeenCalled();
  });
});
