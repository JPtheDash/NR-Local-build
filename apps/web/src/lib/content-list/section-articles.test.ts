import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  SECTION_ARTICLES_PAGE_OLDEST_QUERY,
  SECTION_ARTICLES_PAGE_QUERY,
} from "@nr/sanity/queries";

import { fetchSectionArticlesPage } from "@/lib/content-list/section-articles";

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

describe("fetchSectionArticlesPage", () => {
  beforeEach(() => {
    mockSanityFetch.mockReset();
    mockSanityFetch.mockResolvedValue({
      data: { items: [article("a")], total: 13 },
    });
  });

  it("filters by the section id and pages with an offset window", async () => {
    const page = await fetchSectionArticlesPage({
      sectionId: "section-1",
      query: "",
      page: 2,
      hitsPerPage: 6,
      sort: "newest",
    });

    expect(mockSanityFetch).toHaveBeenCalledWith(
      expect.objectContaining({
        params: { sectionId: "section-1", q: "", offset: 12, end: 18 },
      }),
    );
    expect(page.page).toBe(2);
    expect(page.nbHits).toBe(13);
    expect(page.nbPages).toBe(3);
    expect(page.hitsPerPage).toBe(6);
    expect(page.hits).toHaveLength(1);
  });

  it("runs the descending query when sorted newest", async () => {
    await fetchSectionArticlesPage({
      sectionId: "section-1",
      query: "",
      page: 0,
      hitsPerPage: 6,
      sort: "newest",
    });

    expect(mockSanityFetch).toHaveBeenCalledWith(
      expect.objectContaining({ query: SECTION_ARTICLES_PAGE_QUERY }),
    );
  });

  it("runs the ascending query when sorted oldest", async () => {
    await fetchSectionArticlesPage({
      sectionId: "section-1",
      query: "",
      page: 0,
      hitsPerPage: 6,
      sort: "oldest",
    });

    expect(mockSanityFetch).toHaveBeenCalledWith(
      expect.objectContaining({ query: SECTION_ARTICLES_PAGE_OLDEST_QUERY }),
    );
  });
});
