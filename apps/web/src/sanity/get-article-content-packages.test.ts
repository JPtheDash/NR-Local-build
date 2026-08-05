import { ARTICLE_CONTENT_PACKAGES_QUERY } from "@nr/sanity/queries";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  fetchArticleContentPackagesAction,
  getArticleContentPackages,
} from "@/sanity/get-article-content-packages";

const mockSanityFetch = vi.hoisted(() => vi.fn());
const mockGetTopicIds = vi.hoisted(() => vi.fn());
const mockResolveArticleContentPackages = vi.hoisted(() => vi.fn());

vi.mock("@/sanity/live", () => ({ sanityFetch: mockSanityFetch }));

vi.mock("@/sanity/map-article-content-packages", () => ({
  getTopicIds: mockGetTopicIds,
  resolveArticleContentPackages: mockResolveArticleContentPackages,
}));

const article = {
  _id: "article-1",
  topics: [
    {
      _id: "topic-1",
      title: "Trade Tariffs",
      slug: "trade-tariffs",
      parentSlug: null,
    },
  ],
  tags: [{ label: "Tariffs", value: "tariffs" }],
  section: { _id: "section-1", title: "Politics", slug: "politics" },
};

const headings = {
  standardCardLabel: "More From National Review",
  stickyAdLabel: "Recommended",
};

const fetchOptions = { perspective: "published" as const, stega: false };

const resolvedData = {
  highDensity: null,
  standardCard: null,
  stickyAd: null,
  topicList: null,
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-07-28T00:00:00.000Z"));
  mockGetTopicIds.mockReturnValue(["topic-1"]);
  mockResolveArticleContentPackages.mockReturnValue(resolvedData);
  mockSanityFetch.mockResolvedValue({ data: { some: "query-result" } });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("getArticleContentPackages", () => {
  it("fetches with a recent cutoff, a right-sized pool, and resolves the result", async () => {
    await expect(
      getArticleContentPackages(article, headings, fetchOptions),
    ).resolves.toBe(resolvedData);

    expect(mockSanityFetch).toHaveBeenCalledWith({
      query: ARTICLE_CONTENT_PACKAGES_QUERY,
      params: {
        articleId: "article-1",
        topicIds: ["topic-1"],
        tags: ["tariffs"],
        sectionId: "section-1",
        poolSize: 30,
        recentCutoff: "2023-07-28T00:00:00.000Z",
      },
      perspective: "published",
      stega: false,
    });
    expect(mockResolveArticleContentPackages).toHaveBeenCalledWith(
      { some: "query-result" },
      headings,
    );
  });

  it("falls back to an empty tags array and a null sectionId", async () => {
    await getArticleContentPackages(
      {
        _id: "article-2",
        topics: null,
        tags: null,
        section: null,
      },
      headings,
      fetchOptions,
    );

    expect(mockSanityFetch).toHaveBeenCalledWith({
      query: ARTICLE_CONTENT_PACKAGES_QUERY,
      params: {
        articleId: "article-2",
        topicIds: ["topic-1"],
        tags: [],
        sectionId: null,
        poolSize: 30,
        recentCutoff: "2023-07-28T00:00:00.000Z",
      },
      perspective: "published",
      stega: false,
    });
  });

  it("rethrows the prerender-abort rejection instead of logging it", async () => {
    const hangingRejection = Object.assign(
      new Error("During prerendering, `headers()` rejects."),
      { digest: "HANGING_PROMISE_REJECTION" },
    );
    mockSanityFetch.mockRejectedValue(hangingRejection);
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(
      getArticleContentPackages(article, headings, fetchOptions),
    ).rejects.toBe(hangingRejection);
    expect(consoleSpy).not.toHaveBeenCalled();

    consoleSpy.mockRestore();
  });

  it("returns an empty package set and logs when the fetch fails", async () => {
    const error = new Error("Sanity unavailable");
    mockSanityFetch.mockRejectedValue(error);
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(
      getArticleContentPackages(article, headings, fetchOptions),
    ).resolves.toEqual({
      highDensity: null,
      standardCard: null,
      stickyAd: null,
      topicList: null,
    });
    expect(consoleSpy).toHaveBeenCalledWith(
      "Article content packages resolution failed.",
      { articleId: "article-1", error },
    );

    consoleSpy.mockRestore();
  });
});

describe("fetchArticleContentPackagesAction", () => {
  it("delegates to getArticleContentPackages", async () => {
    await expect(
      fetchArticleContentPackagesAction(article, headings, fetchOptions),
    ).resolves.toBe(resolvedData);
  });
});
