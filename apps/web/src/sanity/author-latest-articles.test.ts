import { beforeEach, describe, expect, it, vi } from "vitest";

import { fetchAuthorLatestArticles } from "@/sanity/author-latest-articles";

type FetchInput = Readonly<{ params: Record<string, unknown> }>;

const mockSanityFetch = vi.hoisted(() =>
  vi.fn<(input: FetchInput) => Promise<{ data: unknown }>>(),
);

vi.mock("@/sanity/live", () => ({ sanityFetch: mockSanityFetch }));

const article = (id: string) => ({
  _id: id,
  title: `Article ${id}`,
  slug: `article-${id}`,
  articleType: "article",
  section: { slug: "politics" },
  podcastSeries: null,
  heroImage: null,
});

const authorIdsAsked = () =>
  mockSanityFetch.mock.calls.map((call) => call[0].params.authorId);

describe("fetchAuthorLatestArticles", () => {
  beforeEach(() => {
    mockSanityFetch.mockReset();
    mockSanityFetch.mockResolvedValue({ data: [] });
  });

  it("asks for nothing when there are no authors", async () => {
    expect(await fetchAuthorLatestArticles([])).toEqual({});
    expect(mockSanityFetch).not.toHaveBeenCalled();
  });

  it("keys each author's own articles by their id", async () => {
    mockSanityFetch.mockResolvedValueOnce({ data: [article("a")] });
    mockSanityFetch.mockResolvedValueOnce({ data: [article("b")] });

    const result = await fetchAuthorLatestArticles(["p1", "p2"]);

    expect(authorIdsAsked()).toEqual(["p1", "p2"]);
    expect(result.p1?.map((item) => item._id)).toEqual(["a"]);
    expect(result.p2?.map((item) => item._id)).toEqual(["b"]);
  });

  it("asks once per author when an id repeats", async () => {
    await fetchAuthorLatestArticles(["p1", "p2", "p1"]);

    expect(authorIdsAsked()).toEqual(["p1", "p2"]);
  });

  it("gives an author with no published articles an empty list", async () => {
    const result = await fetchAuthorLatestArticles(["p1"]);

    expect(result.p1).toEqual([]);
  });

  it("does not let one author's article count limit another's", async () => {
    mockSanityFetch.mockResolvedValueOnce({
      data: [article("a"), article("b"), article("c")],
    });
    mockSanityFetch.mockResolvedValueOnce({
      data: [article("d"), article("e"), article("f")],
    });

    const result = await fetchAuthorLatestArticles(["prolific", "occasional"]);

    expect(result.prolific).toHaveLength(3);
    expect(result.occasional).toHaveLength(3);
  });
});
