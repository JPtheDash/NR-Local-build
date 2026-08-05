import { beforeEach, describe, expect, it, vi } from "vitest";

import { resolveHomePageRecommendedArticles } from "@/lib/recombee/home-page-recommended-articles";
import type {
  RecommendedArticle,
  RecommendedArticles,
} from "@/lib/recombee/recommended-article";

const mockFetch = vi.hoisted(() => vi.fn());
const mockGetRecombeeUserId = vi.hoisted(() => vi.fn());

vi.mock("@/lib/recombee/recommended-articles", () => ({
  fetchRecommendedArticles: mockFetch,
}));

vi.mock("@/lib/recombee/recombee-user-id", () => ({
  getRecombeeUserId: mockGetRecombeeUserId,
}));

const card = (id: string): RecommendedArticle => ({
  title: `Card ${id}`,
  href: `/article/${id}`,
  image: { src: `https://img/${id}.jpg`, alt: "", width: 160, height: 160 },
  authors: [],
});

const recombeeArticles: RecommendedArticles = [
  card("rec-1"),
  card("rec-2"),
  card("rec-3"),
];
const fallbackArticles: RecommendedArticles = [
  card("fb-1"),
  card("fb-2"),
  card("fb-3"),
];

beforeEach(() => {
  mockFetch.mockReset();
  mockGetRecombeeUserId.mockReset();
  mockGetRecombeeUserId.mockResolvedValue("user-1");
});

describe("resolveHomePageRecommendedArticles", () => {
  it("uses Recombee recommendations when the flag is enabled with a scenario", async () => {
    mockFetch.mockResolvedValue(recombeeArticles);

    const result = await resolveHomePageRecommendedArticles({
      flag: {
        enableRecombeeRecommendations: true,
        recombeeScenarioId: "homepage",
        recombeeScenarioType: null,
      },
      fallback: fallbackArticles,
    });

    expect(result).toBe(recombeeArticles);
    expect(mockFetch).toHaveBeenCalledWith({
      userId: "user-1",
      scenario: "homepage",
      count: 3,
    });
  });

  it("falls back to the curated recommendations when Recombee returns nothing", async () => {
    mockFetch.mockResolvedValue(null);

    const result = await resolveHomePageRecommendedArticles({
      flag: {
        enableRecombeeRecommendations: true,
        recombeeScenarioId: "homepage",
        recombeeScenarioType: null,
      },
      fallback: fallbackArticles,
    });

    expect(result).toBe(fallbackArticles);
  });

  it("falls back to the curated recommendations when the Recombee request throws", async () => {
    mockFetch.mockRejectedValue(new Error("recombee unavailable"));
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const result = await resolveHomePageRecommendedArticles({
      flag: {
        enableRecombeeRecommendations: true,
        recombeeScenarioId: "homepage",
        recombeeScenarioType: null,
      },
      fallback: fallbackArticles,
    });

    expect(result).toBe(fallbackArticles);
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  it("uses the curated recommendations without resolving the user when the flag is disabled", async () => {
    const result = await resolveHomePageRecommendedArticles({
      flag: {
        enableRecombeeRecommendations: false,
        recombeeScenarioId: "homepage",
        recombeeScenarioType: null,
      },
      fallback: fallbackArticles,
    });

    expect(result).toBe(fallbackArticles);
    expect(mockFetch).not.toHaveBeenCalled();
    expect(mockGetRecombeeUserId).not.toHaveBeenCalled();
  });

  it("uses the curated recommendations when the scenario is not items-to-user", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const result = await resolveHomePageRecommendedArticles({
      flag: {
        enableRecombeeRecommendations: true,
        recombeeScenarioId: "homepage",
        recombeeScenarioType: "items-to-item",
      },
      fallback: fallbackArticles,
    });

    expect(result).toBe(fallbackArticles);
    expect(mockFetch).not.toHaveBeenCalled();
    expect(mockGetRecombeeUserId).not.toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  it("uses the curated recommendations without resolving the user when no flag is configured", async () => {
    const result = await resolveHomePageRecommendedArticles({
      flag: null,
      fallback: fallbackArticles,
    });

    expect(result).toBe(fallbackArticles);
    expect(mockFetch).not.toHaveBeenCalled();
    expect(mockGetRecombeeUserId).not.toHaveBeenCalled();
  });

  it("uses the curated recommendations without resolving the user when the scenario is missing", async () => {
    const result = await resolveHomePageRecommendedArticles({
      flag: {
        enableRecombeeRecommendations: true,
        recombeeScenarioId: null,
        recombeeScenarioType: null,
      },
      fallback: fallbackArticles,
    });

    expect(result).toBe(fallbackArticles);
    expect(mockFetch).not.toHaveBeenCalled();
    expect(mockGetRecombeeUserId).not.toHaveBeenCalled();
  });
});
