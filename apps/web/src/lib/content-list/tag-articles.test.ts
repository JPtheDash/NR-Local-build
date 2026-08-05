import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  TAG_ARTICLES_PAGE_NEWEST_QUERY,
  TAG_ARTICLES_PAGE_OLDEST_QUERY,
} from "@nr/sanity/queries";

import { fetchTagArticlesPage } from "@/lib/content-list/tag-articles";

const mockSanityFetch = vi.hoisted(() => vi.fn());

vi.mock("@/sanity/live", () => ({ sanityFetch: mockSanityFetch }));

const article = (id: string) => ({
  _id: id,
  title: `Article ${id}`,
  slug: `article-${id}`,
  articleType: "article",
  section: { slug: "news" },
  podcastSeries: null,
  dek: null,
  publicationDate: "2026-01-01",
  heroImage: null,
  byline: null,
  topics: null,
});

describe("fetchTagArticlesPage", () => {
  beforeEach(() => {
    mockSanityFetch.mockReset();
    mockSanityFetch.mockResolvedValue({
      data: { items: [article("a")], total: 13 },
    });
  });

  it("filters by the tag slug and pages with an offset window", async () => {
    const page = await fetchTagArticlesPage({
      slug: "donald-trump",
      query: "",
      page: 2,
      hitsPerPage: 6,
      sort: "newest",
    });

    expect(mockSanityFetch).toHaveBeenCalledWith(
      expect.objectContaining({
        params: { slug: "donald-trump", q: "", offset: 12, end: 18 },
      }),
    );
    expect(page.page).toBe(2);
    expect(page.nbHits).toBe(13);
    expect(page.nbPages).toBe(3);
    expect(page.hitsPerPage).toBe(6);
    expect(page.hits).toHaveLength(1);
  });

  it("wildcards the search term so a part-typed word still matches", async () => {
    await fetchTagArticlesPage({
      slug: "iran",
      query: "nucle",
      page: 0,
      hitsPerPage: 6,
      sort: "newest",
    });

    expect(mockSanityFetch).toHaveBeenCalledWith(
      expect.objectContaining({
        params: { slug: "iran", q: "nucle*", offset: 0, end: 6 },
      }),
    );
  });

  it("runs the descending query when sorted newest", async () => {
    await fetchTagArticlesPage({
      slug: "iran",
      query: "",
      page: 0,
      hitsPerPage: 6,
      sort: "newest",
    });

    expect(mockSanityFetch).toHaveBeenCalledWith(
      expect.objectContaining({ query: TAG_ARTICLES_PAGE_NEWEST_QUERY }),
    );
  });

  it("runs the ascending query when sorted oldest", async () => {
    await fetchTagArticlesPage({
      slug: "iran",
      query: "",
      page: 0,
      hitsPerPage: 6,
      sort: "oldest",
    });

    expect(mockSanityFetch).toHaveBeenCalledWith(
      expect.objectContaining({ query: TAG_ARTICLES_PAGE_OLDEST_QUERY }),
    );
  });

  it("reports a single page when the tag has no articles", async () => {
    mockSanityFetch.mockResolvedValue({ data: { items: [], total: 0 } });

    const page = await fetchTagArticlesPage({
      slug: "unused",
      query: "",
      page: 0,
      hitsPerPage: 6,
      sort: "newest",
    });

    expect(page.hits).toEqual([]);
    expect(page.nbHits).toBe(0);
    expect(page.nbPages).toBe(1);
  });
});
