import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { GET } from "@/app/api/content-list/tag/[slug]/route";

const mockFetchTagArticlesPage = vi.hoisted(() => vi.fn());

vi.mock("@/lib/content-list/tag-articles", () => ({
  fetchTagArticlesPage: mockFetchTagArticlesPage,
}));

const listPage = {
  hits: [],
  page: 0,
  nbPages: 1,
  nbHits: 0,
  hitsPerPage: 6,
};

const request = (search: string) =>
  new NextRequest(`http://localhost/api/content-list/tag/iran${search}`);

const params = (slug: string) => ({ params: Promise.resolve({ slug }) });

describe("GET /api/content-list/tag/[slug]", () => {
  beforeEach(() => {
    mockFetchTagArticlesPage.mockReset();
    mockFetchTagArticlesPage.mockResolvedValue(listPage);
  });

  it("returns the requested page for the tag", async () => {
    const response = await GET(
      request("?query=nuclear&page=1&hitsPerPage=6"),
      params("iran"),
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual(listPage);
    expect(mockFetchTagArticlesPage).toHaveBeenCalledWith({
      slug: "iran",
      query: "nuclear",
      page: 1,
      hitsPerPage: 6,
      sort: "newest",
    });
  });

  it("defaults to the newest sort when none is given", async () => {
    await GET(request(""), params("iran"));

    expect(mockFetchTagArticlesPage).toHaveBeenCalledWith(
      expect.objectContaining({ sort: "newest", query: "", page: 0 }),
    );
  });

  it("forwards an explicit oldest sort", async () => {
    await GET(request("?sort=oldest"), params("iran"));

    expect(mockFetchTagArticlesPage).toHaveBeenCalledWith(
      expect.objectContaining({ sort: "oldest" }),
    );
  });

  it("rejects unusable input instead of guessing at it", async () => {
    const unknownSort = await GET(request("?sort=sideways"), params("iran"));
    const emptySlug = await GET(request(""), params(""));
    const outOfRangePage = await GET(request("?page=9999"), params("iran"));

    expect(unknownSort.status).toBe(400);
    expect(emptySlug.status).toBe(400);
    expect(outOfRangePage.status).toBe(400);
    expect(mockFetchTagArticlesPage).not.toHaveBeenCalled();
  });
});
