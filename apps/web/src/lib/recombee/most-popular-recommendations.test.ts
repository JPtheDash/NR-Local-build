import { cacheLife, cacheTag } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { fetchMostPopularRecommendations } from "@/lib/recombee/most-popular-recommendations";
import { SHARED_RECOMBEE_USER_ID } from "@/lib/recombee/shared-recombee-user";

const mockRecommend = vi.hoisted(() => vi.fn());
const mockHydrate = vi.hoisted(() => vi.fn());
const mockMap = vi.hoisted(() => vi.fn());
const mockIsConfigured = vi.hoisted(() => vi.fn());
const mockClient = vi.hoisted(() => ({}));

vi.mock("@nr/recombee/recommend-item-ids", () => ({
  recommendItemIds: mockRecommend,
}));

vi.mock("@/lib/recombee/client", () => ({
  getRecombeeClient: () => mockClient,
  isRecombeeConfigured: mockIsConfigured,
}));

vi.mock("@/sanity/get-published-recommended-article", () => ({
  getPublishedRecommendedArticle: mockHydrate,
}));

vi.mock("@/sanity/map-most-popular-content-package", () => ({
  mapMostPopularContentPackage: mockMap,
}));

const mockCacheLife = vi.mocked(cacheLife);
const mockCacheTag = vi.mocked(cacheTag);

const options = {
  label: "Most Popular",
  scenario: "most-popular",
} as const;

beforeEach(() => {
  vi.clearAllMocks();
  mockIsConfigured.mockReturnValue(true);
  mockRecommend.mockResolvedValue({
    recommId: "most-popular-rec",
    ids: ["article-2", "article-1"],
  });
  mockHydrate.mockImplementation((id: string) => Promise.resolve({ _id: id }));
  mockMap.mockReturnValue({ label: options.label, items: [] });
});

describe("fetchMostPopularRecommendations", () => {
  it("caches shared recommendation ids, then hydrates each id independently", async () => {
    await fetchMostPopularRecommendations(options);

    expect(mockCacheLife).toHaveBeenCalledWith({
      stale: 300,
      revalidate: 3600,
      expire: 3600,
    });
    expect(mockCacheTag).toHaveBeenCalledExactlyOnceWith("most-popular");
    expect(mockRecommend).toHaveBeenCalledWith({
      client: mockClient,
      userId: SHARED_RECOMBEE_USER_ID,
      count: 18,
      scenario: "most-popular",
    });
    expect(mockHydrate).toHaveBeenNthCalledWith(1, "article-2");
    expect(mockHydrate).toHaveBeenNthCalledWith(2, "article-1");
    expect(mockMap).toHaveBeenCalledWith({
      articles: [{ _id: "article-2" }, { _id: "article-1" }],
      label: "Most Popular",
    });
  });

  it("drops ids whose article hydration finds no published document", async () => {
    mockHydrate.mockImplementation((id: string) =>
      Promise.resolve(id === "article-1" ? { _id: id } : null),
    );

    await fetchMostPopularRecommendations(options);

    expect(mockMap).toHaveBeenCalledWith({
      articles: [{ _id: "article-1" }],
      label: "Most Popular",
    });
  });

  it("returns null without hydrating when Recombee returns no ids", async () => {
    mockRecommend.mockResolvedValue({ recommId: "most-popular-rec", ids: [] });

    await expect(fetchMostPopularRecommendations(options)).resolves.toBeNull();

    expect(mockHydrate).not.toHaveBeenCalled();
    expect(mockMap).not.toHaveBeenCalled();
  });

  it("does not call Recombee when configuration or the scenario is missing", async () => {
    mockIsConfigured.mockReturnValue(false);
    await expect(fetchMostPopularRecommendations(options)).resolves.toBeNull();

    mockIsConfigured.mockReturnValue(true);
    await expect(
      fetchMostPopularRecommendations({ ...options, scenario: " " }),
    ).resolves.toBeNull();

    expect(mockRecommend).not.toHaveBeenCalled();
  });
});
