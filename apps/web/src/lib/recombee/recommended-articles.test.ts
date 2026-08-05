import { describe, expect, it, vi } from "vitest";

import {
  fetchRecommendedArticles,
  mapRecommendationsToArticles,
} from "@/lib/recombee/recommended-articles";

import { cacheLife } from "next/cache";

const mockRecommendArticles = vi.hoisted(() => vi.fn());
const mockCacheLife = vi.mocked(cacheLife);

vi.mock("@nr/recombee/recommend-articles", () => ({
  recommendArticles: mockRecommendArticles,
}));

vi.mock("@/lib/recombee/client", () => ({
  isRecombeeConfigured: () => true,
  getRecombeeClient: () => ({}),
}));

const recommendationValues = (suffix: string) => ({
  title: `Title ${suffix}`,
  url: `/article/slug-${suffix}`,
  image: `https://cdn.sanity.io/images/x/production/${suffix}.jpg`,
  bylines: JSON.stringify([
    {
      id: `person-${suffix}`,
      name: `Author ${suffix}`,
      slug: `author-${suffix}`,
    },
  ]),
});

const mappedAuthor = (suffix: string) => ({
  _id: `person-${suffix}`,
  name: `Author ${suffix}`,
  href: `/authors/author-${suffix}`,
});

describe("mapRecommendationsToArticles", () => {
  it("maps three valid recommendations to card-ready articles", () => {
    const articles = mapRecommendationsToArticles(
      [
        { id: "a", values: recommendationValues("a") },
        { id: "b", values: recommendationValues("b") },
        { id: "c", values: recommendationValues("c") },
      ],
      "rec-1",
    );

    expect(articles).toEqual([
      {
        title: "Title a",
        href: "/article/slug-a?recommId=rec-1",
        image: {
          src: "https://cdn.sanity.io/images/x/production/a.jpg",
          alt: "",
          width: 160,
          height: 160,
        },
        authors: [mappedAuthor("a")],
      },
      {
        title: "Title b",
        href: "/article/slug-b?recommId=rec-1",
        image: {
          src: "https://cdn.sanity.io/images/x/production/b.jpg",
          alt: "",
          width: 160,
          height: 160,
        },
        authors: [mappedAuthor("b")],
      },
      {
        title: "Title c",
        href: "/article/slug-c?recommId=rec-1",
        image: {
          src: "https://cdn.sanity.io/images/x/production/c.jpg",
          alt: "",
          width: 160,
          height: 160,
        },
        authors: [mappedAuthor("c")],
      },
    ]);
  });

  it("defaults missing bylines to an empty byline", () => {
    const { title, url, image } = recommendationValues("a");
    const articles = mapRecommendationsToArticles(
      [
        { id: "a", values: { title, url, image } },
        { id: "b", values: recommendationValues("b") },
        { id: "c", values: recommendationValues("c") },
      ],
      "rec-1",
    );

    expect(articles?.[0].authors).toEqual([]);
  });

  it("keeps the card but drops the byline when bylines is malformed JSON", () => {
    const articles = mapRecommendationsToArticles(
      [
        { id: "a", values: { ...recommendationValues("a"), bylines: "{nope" } },
        { id: "b", values: recommendationValues("b") },
        { id: "c", values: recommendationValues("c") },
      ],
      "rec-1",
    );

    expect(articles?.[0].title).toBe("Title a");
    expect(articles?.[0].authors).toEqual([]);
  });

  it("drops slugless byline entries (custom-byline fallbacks) instead of rendering dead text", () => {
    const articles = mapRecommendationsToArticles(
      [
        {
          id: "a",
          values: {
            ...recommendationValues("a"),
            bylines:
              '[{"id":null,"name":"NR Staff","slug":null},{"id":"p1","name":"Jane Smith","slug":"jane-smith"}]',
          },
        },
        { id: "b", values: recommendationValues("b") },
        { id: "c", values: recommendationValues("c") },
      ],
      "rec-1",
    );

    expect(articles?.[0].authors).toEqual([
      { _id: "p1", name: "Jane Smith", href: "/authors/jane-smith" },
    ]);
  });

  it("tolerates byline entries synced before the id field existed", () => {
    const articles = mapRecommendationsToArticles(
      [
        {
          id: "a",
          values: {
            ...recommendationValues("a"),
            bylines: '[{"name":"Jane Smith","slug":"jane-smith"}]',
          },
        },
        { id: "b", values: recommendationValues("b") },
        { id: "c", values: recommendationValues("c") },
      ],
      "rec-1",
    );

    expect(articles?.[0].authors).toEqual([
      { _id: "jane-smith", name: "Jane Smith", href: "/authors/jane-smith" },
    ]);
  });

  it("drops items missing a card field and keeps the rest", () => {
    const { title, url, bylines } = recommendationValues("a");
    const articles = mapRecommendationsToArticles(
      [
        { id: "a", values: { title, url, bylines } },
        { id: "b", values: recommendationValues("b") },
        { id: "c", values: recommendationValues("c") },
      ],
      "rec-1",
    );

    expect(articles).toHaveLength(2);
    expect(articles.map((article) => article.title)).toEqual([
      "Title b",
      "Title c",
    ]);
  });

  it("returns an empty list for an empty response", () => {
    expect(mapRecommendationsToArticles([], "rec-1")).toEqual([]);
  });
});

describe("fetchRecommendedArticles", () => {
  it("skips the Recombee call while no scenario is configured", async () => {
    const articles = await fetchRecommendedArticles({
      userId: "user-1",
      scenario: "",
      count: 3,
    });

    expect(articles).toBeNull();
    expect(mockRecommendArticles).not.toHaveBeenCalled();
  });

  it("requests the configured count for the user and scenario", async () => {
    mockRecommendArticles.mockResolvedValue({
      recommId: "rec-1",
      recommendations: [
        { id: "a", values: recommendationValues("a") },
        { id: "b", values: recommendationValues("b") },
        { id: "c", values: recommendationValues("c") },
      ],
    });

    const articles = await fetchRecommendedArticles({
      userId: "user-2",
      scenario: "homepage",
      count: 6,
    });

    expect(mockRecommendArticles).toHaveBeenCalledWith({
      client: {},
      userId: "user-2",
      count: 6,
      scenario: "homepage",
    });
    expect(articles).toHaveLength(3);
    expect(mockCacheLife).toHaveBeenCalledWith({
      stale: 60,
      revalidate: 60,
      expire: 300,
    });
  });
});
