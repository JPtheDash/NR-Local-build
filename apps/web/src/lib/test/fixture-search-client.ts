import type {
  ContentHit,
  ContentSearchClient,
} from "@/lib/content-search/types";

type FixtureSearchClientOptions = Readonly<{
  delayMs?: number;
  /** Served instead of the fixture hits when a request carries sort=oldest. */
  oldestHits?: readonly ContentHit[];
  /** Simulates a real Algolia response with click Insights enabled. */
  queryID?: string;
}>;

type FacetFilterGroup = string | readonly string[];

type FixtureRequest = Readonly<{
  indexName: string;
  params?: Readonly<{
    query?: string;
    page?: number;
    hitsPerPage?: number;
    facetFilters?: readonly FacetFilterGroup[];
    numericFilters?: readonly FacetFilterGroup[];
    sort?: string;
  }>;
}>;

const delay = (ms: number) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

function facetCounts(
  hits: readonly ContentHit[],
  getValues: (hit: ContentHit) => readonly string[],
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const hit of hits) {
    for (const value of getValues(hit)) {
      counts[value] = (counts[value] ?? 0) + 1;
    }
  }
  return counts;
}

function authorNames(hit: ContentHit): readonly string[] {
  return hit.authors.map((author) => author.name);
}

function authorIds(hit: ContentHit): readonly string[] {
  return hit.authors.map((author) => author._id);
}

function articleTypeValues(hit: ContentHit): readonly string[] {
  return hit.articleType ? [hit.articleType] : [];
}

function topicIds(hit: ContentHit): readonly string[] {
  return (hit.topics ?? []).map((topic) => topic._id);
}

function publicationTimestamp(hit: ContentHit): number {
  return hit.publishedAt ? Math.floor(Date.parse(hit.publishedAt) / 1000) : 0;
}

// "attribute:value" strings as sent by react-instantsearch: entries are AND'd,
// string-arrays within an entry are OR'd.
function matchesFacetValue(hit: ContentHit, entry: string): boolean {
  const [attribute, value] = entry.split(":", 2);
  if (attribute === "authors") {
    return hit.authors.some((author) => author.name === value);
  }
  if (attribute === "authorIds") {
    return hit.authors.some((author) => author._id === value);
  }
  if (attribute === "articleType") {
    return hit.articleType === value;
  }
  return true;
}

// "attribute>=value"/"attribute<=value" strings as sent by react-instantsearch's
// range connector (a disjunctive facet, so unlike facetFilters this only
// narrows the hits — the facet stats below stay computed pre-refinement).
function matchesNumericFilter(hit: ContentHit, entry: string): boolean {
  // eslint-disable-next-line security/detect-unsafe-regex -- anchored, no nested quantifiers over shared input; not vulnerable to ReDoS
  const match = /^publicationTimestamp(>=|<=)(-?\d+(?:\.\d+)?)$/.exec(entry);
  if (!match) {
    return true;
  }
  const [, operator, valueText] = match;
  const value = Number(valueText);
  const timestamp = publicationTimestamp(hit);
  return operator === ">=" ? timestamp >= value : timestamp <= value;
}

// Entries within a group are OR'd, groups are AND'd — the shape both
// facetFilters and numericFilters send.
function matchesFilterGroups(
  groups: readonly FacetFilterGroup[] | undefined,
  predicate: (entry: string) => boolean,
): boolean {
  return (groups ?? []).every((group) => {
    const entries: readonly string[] =
      typeof group === "string" ? [group] : group;
    return entries.some(predicate);
  });
}

function hitMatchesRequest(
  hit: ContentHit,
  params: FixtureRequest["params"],
): boolean {
  return (
    matchesFilterGroups(params?.facetFilters, (entry) =>
      matchesFacetValue(hit, entry),
    ) &&
    matchesFilterGroups(params?.numericFilters, (entry) =>
      matchesNumericFilter(hit, entry),
    )
  );
}

function publicationTimestampStats(
  hits: readonly ContentHit[],
): { min: number; max: number } | undefined {
  if (hits.length === 0) {
    return undefined;
  }
  const timestamps = hits.map(publicationTimestamp);
  return { min: Math.min(...timestamps), max: Math.max(...timestamps) };
}

function sortByIndexName(
  hits: readonly ContentHit[],
  indexName: string,
): ContentHit[] {
  if (!indexName.endsWith("_date_desc") && !indexName.endsWith("_date_asc")) {
    return [...hits];
  }
  const direction = indexName.endsWith("_date_desc") ? "desc" : "asc";
  return hits.toSorted((a, b) => {
    const aTime = a.publishedAt == null ? 0 : Date.parse(a.publishedAt);
    const bTime = b.publishedAt == null ? 0 : Date.parse(b.publishedAt);
    return direction === "desc" ? bTime - aTime : aTime - bTime;
  });
}

/**
 * In-memory InstantSearch client for stories and tests: filters the fixture
 * hits by title substring and pages them like a real backend.
 */
export function createFixtureSearchClient(
  fixtureHits: readonly ContentHit[],
  { delayMs = 0, oldestHits, queryID }: FixtureSearchClientOptions = {},
): ContentSearchClient {
  const search = async (requests: readonly FixtureRequest[]) => {
    if (delayMs > 0) {
      await delay(delayMs);
    }
    const results = requests.map((request) => {
      const query = request.params?.query ?? "";
      const page = request.params?.page ?? 0;
      const hitsPerPage = request.params?.hitsPerPage ?? 40;
      const source =
        oldestHits !== undefined && request.params?.sort === "oldest"
          ? oldestHits
          : fixtureHits;
      const filtered = source.filter((hit) =>
        hit.title.toLowerCase().includes(query.toLowerCase()),
      );
      const refined = sortByIndexName(
        filtered.filter((hit) => hitMatchesRequest(hit, request.params)),
        request.indexName,
      );
      const dateStats = publicationTimestampStats(filtered);
      return {
        hits: refined.slice(page * hitsPerPage, (page + 1) * hitsPerPage),
        page,
        nbHits: refined.length,
        nbPages: Math.max(1, Math.ceil(refined.length / hitsPerPage)),
        hitsPerPage,
        processingTimeMS: 0,
        query,
        params: "",
        index: request.indexName,
        ...(queryID ? { queryID } : {}),
        facets: {
          authors: facetCounts(filtered, authorNames),
          authorIds: facetCounts(filtered, authorIds),
          articleType: facetCounts(filtered, articleTypeValues),
          topicIds: facetCounts(filtered, topicIds),
          // The helper only reads facets_stats for a key present here, even
          // though a numeric attribute has no meaningful value counts.
          publicationTimestamp: {},
        },
        ...(dateStats
          ? { facets_stats: { publicationTimestamp: dateStats } }
          : {}),
      };
    });
    return { results };
  };

  // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- the fixture serves the narrow single-index queries our views issue
  return { search } as ContentSearchClient;
}
