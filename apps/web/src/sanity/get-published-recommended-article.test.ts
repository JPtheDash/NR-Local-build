import { RECOMMENDED_ARTICLE_BY_ID_QUERY } from "@nr/sanity/queries";
import { cacheLife } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { getPublishedRecommendedArticle } from "@/sanity/get-published-recommended-article";

const mockSanityFetch = vi.hoisted(() => vi.fn());

vi.mock("@/sanity/live", () => ({ sanityFetch: mockSanityFetch }));

const mockCacheLife = vi.mocked(cacheLife);

beforeEach(() => {
  vi.clearAllMocks();
});

describe("getPublishedRecommendedArticle", () => {
  it("fetches one article with an hourly cache fallback", async () => {
    const article = { _id: "article-1" };
    mockSanityFetch.mockResolvedValue({ data: article });

    await expect(getPublishedRecommendedArticle("article-1")).resolves.toBe(
      article,
    );

    expect(mockCacheLife).toHaveBeenCalledWith("hours");
    expect(mockSanityFetch).toHaveBeenCalledWith({
      query: RECOMMENDED_ARTICLE_BY_ID_QUERY,
      params: { id: "article-1" },
      perspective: "published",
      stega: false,
    });
  });
});
