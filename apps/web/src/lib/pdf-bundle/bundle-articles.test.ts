import { describe, expect, it, vi } from "vitest";

const mockFetch = vi.hoisted(() => vi.fn());

vi.mock("@/sanity/sync-client", () => ({
  getSyncClient: () => ({ fetch: mockFetch }),
}));

import { fetchBundleArticles } from "@/lib/pdf-bundle/bundle-articles";

const doc = (id: string) => ({
  _id: id,
  title: `Title ${id}`,
  slug: `slug-${id}`,
  heroImageUrl: null,
  publicationDate: null,
  authors: null,
  customByline: null,
  summaryDek: "",
  bodyCopy: null,
});

describe("fetchBundleArticles", () => {
  it("returns articles in the pinned order, dropping unpublished ids", async () => {
    mockFetch.mockResolvedValue([doc("b"), doc("a")]);

    const articles = await fetchBundleArticles(["a", "gone", "b"]);

    expect(articles.map((article) => article._id)).toEqual(["a", "b"]);
  });
});
