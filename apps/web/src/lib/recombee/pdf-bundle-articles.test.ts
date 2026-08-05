import { beforeEach, describe, expect, it, vi } from "vitest";

const mockRecommendArticles = vi.hoisted(() => vi.fn());

vi.mock("@nr/recombee/recommend-articles", () => ({
  recommendArticles: mockRecommendArticles,
}));

vi.mock("@/lib/recombee/client", () => ({
  isRecombeeConfigured: () => true,
  getRecombeeClient: () => ({}),
}));

import { fetchPdfBundlePreview } from "@/lib/recombee/pdf-bundle-articles";

const recommendation = (id: string) => ({
  id,
  values: {
    title: `Title ${id}`,
    url: `/article/slug-${id}`,
    image: `https://cdn.sanity.io/images/x/production/${id}.jpg`,
    bylines: JSON.stringify([
      { id: `person-${id}`, name: `Author ${id}`, slug: `author-${id}` },
    ]),
  },
});

describe("fetchPdfBundlePreview", () => {
  beforeEach(() => {
    mockRecommendArticles.mockReset();
  });

  it("keeps the Recombee item id on every mapped article", async () => {
    mockRecommendArticles.mockResolvedValue({
      recommId: "rec-1",
      recommendations: [recommendation("a"), recommendation("b")],
    });

    const preview = await fetchPdfBundlePreview({
      userId: "user_1",
      scenario: "pdf-article-bundle",
      count: 10,
    });

    expect(preview?.recommId).toBe("rec-1");
    expect(preview?.articles.map((article) => article.id)).toEqual(["a", "b"]);
    expect(preview?.articles[0]).toMatchObject({
      title: "Title a",
      href: "/article/slug-a?recommId=rec-1",
    });
  });

  it("drops unrenderable items but keeps the rest", async () => {
    mockRecommendArticles.mockResolvedValue({
      recommId: "rec-1",
      recommendations: [
        { id: "broken", values: { title: "No url or image" } },
        recommendation("b"),
      ],
    });

    const preview = await fetchPdfBundlePreview({
      userId: "user_1",
      scenario: "pdf-article-bundle",
      count: 10,
    });

    expect(preview?.articles.map((article) => article.id)).toEqual(["b"]);
  });

  it("returns null when nothing is renderable", async () => {
    mockRecommendArticles.mockResolvedValue({
      recommId: "rec-1",
      recommendations: [],
    });

    await expect(
      fetchPdfBundlePreview({
        userId: "user_1",
        scenario: "pdf-article-bundle",
        count: 10,
      }),
    ).resolves.toBeNull();
  });

  it("returns null when the scenario is empty", async () => {
    await expect(
      fetchPdfBundlePreview({ userId: "user_1", scenario: "", count: 10 }),
    ).resolves.toBeNull();
    expect(mockRecommendArticles).not.toHaveBeenCalled();
  });
});
