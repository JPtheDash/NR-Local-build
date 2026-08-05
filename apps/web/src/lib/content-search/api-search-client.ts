import type {
  ContentSearchClient,
  SearchListPage,
} from "@/lib/content-search/types";
import { contentListPageSchema } from "@/lib/content-search/types";

type RawSearchRequest = Readonly<{
  indexName: string;
  params?: Readonly<{
    query?: string;
    page?: number;
    hitsPerPage?: number;
    /** Forwarded from `<Configure sort>` by list views that offer sorting. */
    sort?: string;
  }>;
}>;

const DEFAULT_HITS_PER_PAGE = 40;

const toSearchParams = (
  request: RawSearchRequest,
  recommId: string | undefined,
): URLSearchParams =>
  new URLSearchParams({
    query: request.params?.query ?? "",
    page: String(request.params?.page ?? 0),
    hitsPerPage: String(request.params?.hitsPerPage ?? DEFAULT_HITS_PER_PAGE),
    ...(recommId === undefined ? {} : { recommId }),
    ...(request.params?.sort === undefined
      ? {}
      : { sort: request.params.sort }),
  });

const toSearchResponse = (
  listPage: SearchListPage,
  request: RawSearchRequest,
) => ({
  hits: listPage.hits,
  page: listPage.page,
  nbHits: listPage.nbHits,
  nbPages: listPage.nbPages,
  hitsPerPage: listPage.hitsPerPage,
  processingTimeMS: 0,
  query: request.params?.query ?? "",
  params: "",
  index: request.indexName,
});

async function fetchContentListPage(
  endpoint: string,
  searchParams: URLSearchParams,
  parsePage: (data: unknown) => SearchListPage,
): Promise<SearchListPage> {
  const response = await fetch(`${endpoint}?${searchParams.toString()}`);
  if (!response.ok) {
    throw new Error(
      `Content list request to ${endpoint} failed (${response.status})`,
    );
  }
  return parsePage(await response.json());
}

const parseContentListPage = (data: unknown): SearchListPage =>
  contentListPageSchema.parse(data);

/**
 * Adapts an internal content-list API route (Sanity, Recombee, or
 * saved-articles backed) to the InstantSearch `searchClient` interface, so the
 * same list UI swaps backends by endpoint. `parsePage` swaps the hit shape —
 * the default validates article hits; the author hub passes its own.
 *
 * Sequential paging carries the previous response's Recombee `recommId`
 * forward so the route can chain `RecommendNextItems`; the chain resets when
 * the query changes or paging restarts.
 */
export function createApiSearchClient(
  endpoint: string,
  parsePage: (data: unknown) => SearchListPage = parseContentListPage,
): ContentSearchClient {
  const chain: { recommId: string | undefined; query: string } = {
    recommId: undefined,
    query: "",
  };

  const search = async (requests: readonly RawSearchRequest[]) => {
    const results = [];
    for (const request of requests) {
      const query = request.params?.query ?? "";
      const page = request.params?.page ?? 0;
      const chainedRecommId =
        page > 0 && query === chain.query ? chain.recommId : undefined;

      const listPage = await fetchContentListPage(
        endpoint,
        toSearchParams(request, chainedRecommId),
        parsePage,
      );

      // eslint-disable-next-line require-atomic-updates -- pages are fetched sequentially by design; each response intentionally replaces the chain state
      chain.recommId = listPage.recommId;
      // eslint-disable-next-line require-atomic-updates -- same sequential-chain contract as above
      chain.query = query;

      results.push(toSearchResponse(listPage, request));
    }

    return { results };
  };

  // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- the route returns Algolia-shaped pages, but only for the single-index queries our views issue, which is narrower than the full Algolia client contract
  return { search } as ContentSearchClient;
}
