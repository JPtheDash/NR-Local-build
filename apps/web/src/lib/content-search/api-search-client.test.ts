import { afterEach, describe, expect, it, vi } from "vitest";

import { createApiSearchClient } from "@/lib/content-search/api-search-client";
import type {
  AuthorListPage,
  ContentListPage,
  ContentSearchClient,
} from "@/lib/content-search/types";
import { authorListPageSchema } from "@/lib/content-search/types";

const ENDPOINT = "/api/content-list/your-feed";

const listPage = (overrides: Partial<ContentListPage>): ContentListPage => ({
  hits: [
    {
      objectID: "article-1",
      title: "Article One",
      slug: "article-one",
      href: "/article/article-one",
      authors: [{ _id: "a1", name: "Jane Smith", href: "/author/jane-smith" }],
    },
  ],
  page: 0,
  nbPages: 3,
  nbHits: 90,
  hitsPerPage: 40,
  ...overrides,
});

const authorPage = (overrides: Partial<AuthorListPage>): AuthorListPage => ({
  hits: [
    {
      objectID: "person-1",
      name: "Jane Smith",
      href: "/authors/jane-smith",
    },
  ],
  page: 0,
  nbPages: 2,
  nbHits: 10,
  hitsPerPage: 40,
  ...overrides,
});

const parseAuthorPage = (data: unknown) => authorListPageSchema.parse(data);

const jsonResponse = (body: unknown, status = 200) =>
  Response.json(body, { status });

type FetchMock = ReturnType<typeof vi.fn<(input: string) => Promise<Response>>>;

const requestParams = (
  fetchMock: FetchMock,
  call: number,
): Record<string, string> => {
  const url = new URL(fetchMock.mock.calls[call][0], "http://localhost");
  return Object.fromEntries(url.searchParams);
};

const search = (
  client: ContentSearchClient,
  ...requests: { indexName: string; params: Record<string, unknown> }[]
) => client.search(requests as never);

const searchRequest = (query: string, page: number) => ({
  indexName: "your-feed",
  params: { query, page, hitsPerPage: 40 },
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("createApiSearchClient", () => {
  it("requests the search state and maps the page to an Algolia-shaped result", async () => {
    const fetchMock: FetchMock = vi.fn();
    fetchMock.mockResolvedValue(jsonResponse(listPage({})));
    vi.stubGlobal("fetch", fetchMock);

    const client = createApiSearchClient(ENDPOINT);
    const { results } = await search(client, searchRequest("iran", 0));

    expect(fetchMock).toHaveBeenCalledWith(
      `${ENDPOINT}?query=iran&page=0&hitsPerPage=40`,
    );
    expect(results[0]).toMatchObject({
      page: 0,
      nbPages: 3,
      nbHits: 90,
      hitsPerPage: 40,
      query: "iran",
      hits: [
        expect.objectContaining({
          objectID: "article-1",
          title: "Article One",
        }),
      ],
    });
  });

  it("chains the previous recommId on the next page of the same query", async () => {
    const fetchMock: FetchMock = vi.fn();
    fetchMock
      .mockResolvedValueOnce(jsonResponse(listPage({ recommId: "rec-1" })))
      .mockResolvedValueOnce(
        jsonResponse(listPage({ page: 1, recommId: "rec-2" })),
      );
    vi.stubGlobal("fetch", fetchMock);

    const client = createApiSearchClient(ENDPOINT);
    await search(client, searchRequest("", 0));
    await search(client, searchRequest("", 1));

    expect(requestParams(fetchMock, 0)).toEqual({
      query: "",
      page: "0",
      hitsPerPage: "40",
    });
    expect(requestParams(fetchMock, 1)).toEqual({
      query: "",
      page: "1",
      hitsPerPage: "40",
      recommId: "rec-1",
    });
  });

  it("validates pages with a caller-provided parser", async () => {
    const fetchMock: FetchMock = vi.fn();
    fetchMock.mockResolvedValue(jsonResponse(authorPage({})));
    vi.stubGlobal("fetch", fetchMock);

    const client = createApiSearchClient(ENDPOINT, parseAuthorPage);
    const { results } = await search(client, searchRequest("", 0));

    expect(results[0]).toMatchObject({
      nbPages: 2,
      hits: [expect.objectContaining({ objectID: "person-1" })],
    });
  });

  it("drops the recommId chain when the query changes", async () => {
    const fetchMock: FetchMock = vi.fn();
    fetchMock
      .mockResolvedValueOnce(jsonResponse(listPage({ recommId: "rec-1" })))
      .mockResolvedValueOnce(jsonResponse(listPage({})));
    vi.stubGlobal("fetch", fetchMock);

    const client = createApiSearchClient(ENDPOINT);
    await search(client, searchRequest("", 0));
    await search(client, searchRequest("economy", 0));

    expect(requestParams(fetchMock, 1)).toEqual({
      query: "economy",
      page: "0",
      hitsPerPage: "40",
    });
  });

  it("forwards a sort from Configure so the route can order the page", async () => {
    const fetchMock: FetchMock = vi.fn();
    fetchMock.mockResolvedValue(jsonResponse(listPage({})));
    vi.stubGlobal("fetch", fetchMock);

    const client = createApiSearchClient(ENDPOINT);
    await search(client, {
      indexName: "tag-stories-iran",
      params: { query: "", page: 0, hitsPerPage: 6, sort: "oldest" },
    });

    expect(requestParams(fetchMock, 0)).toMatchObject({ sort: "oldest" });
  });

  it("omits the sort param for lists that do not offer sorting", async () => {
    const fetchMock: FetchMock = vi.fn();
    fetchMock.mockResolvedValue(jsonResponse(listPage({})));
    vi.stubGlobal("fetch", fetchMock);

    const client = createApiSearchClient(ENDPOINT);
    await search(client, searchRequest("", 0));

    expect(requestParams(fetchMock, 0)).not.toHaveProperty("sort");
  });

  it("rejects when the route responds with an error status", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({}, 500)));

    const client = createApiSearchClient(ENDPOINT);

    await expect(search(client, searchRequest("", 0))).rejects.toThrow(
      "failed (500)",
    );
  });

  it("rejects when the route responds with a malformed page", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(jsonResponse({ hits: "nope" })),
    );

    const client = createApiSearchClient(ENDPOINT);

    await expect(search(client, searchRequest("", 0))).rejects.toThrow();
  });
});
