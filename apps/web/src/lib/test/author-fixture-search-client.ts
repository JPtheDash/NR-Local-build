import type {
  AuthorHit,
  ContentSearchClient,
} from "@/lib/content-search/types";

type AuthorFixtureSearchClientOptions = Readonly<{
  delayMs?: number;
  /** Every request rejects — the listing's error state. */
  failWith?: Error;
}>;

type AuthorFixtureRequest = Readonly<{
  indexName: string;
  params?: Readonly<{
    query?: string;
    page?: number;
    hitsPerPage?: number;
  }>;
}>;

const delay = (ms: number) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

/**
 * In-memory InstantSearch client for author hub stories and tests: filters
 * the fixture authors by name substring and pages them like the API route.
 */
export function createAuthorFixtureSearchClient(
  fixtureHits: readonly AuthorHit[],
  { delayMs = 0, failWith }: AuthorFixtureSearchClientOptions = {},
): ContentSearchClient {
  const search = async (requests: readonly AuthorFixtureRequest[]) => {
    if (delayMs > 0) {
      await delay(delayMs);
    }
    if (failWith) {
      throw failWith;
    }
    const results = requests.map((request) => {
      const query = request.params?.query ?? "";
      const page = request.params?.page ?? 0;
      const hitsPerPage = request.params?.hitsPerPage ?? 10;
      const filtered = fixtureHits.filter((hit) =>
        hit.name.toLowerCase().includes(query.toLowerCase()),
      );
      return {
        hits: filtered.slice(page * hitsPerPage, (page + 1) * hitsPerPage),
        page,
        nbHits: filtered.length,
        nbPages: Math.max(1, Math.ceil(filtered.length / hitsPerPage)),
        hitsPerPage,
        processingTimeMS: 0,
        query,
        params: "",
        index: request.indexName,
      };
    });
    return { results };
  };

  // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- the fixture serves the narrow single-index queries our views issue
  return { search } as ContentSearchClient;
}
