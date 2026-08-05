import { liteClient } from "algoliasearch/lite";

import type { ArticleRecord } from "@nr/algolia/article-record";
import { buildArticlePath } from "@nr/sanity/lib/urls/build-article-path";

import { env } from "@/env";
import { fetchAuthorLookup } from "@/lib/content-search/fetch-author-lookup";
import type { SearchAuthorLookup } from "@/lib/content-search/fetch-author-lookup";
import type {
  ContentHit,
  ContentHitAuthor,
  ContentSearchClient,
} from "@/lib/content-search/types";

export const ALGOLIA_LIST_IMAGE_SIZE = 308;

// The lite client's hit container intersects `Record<string, any>`, which
// collapses `.hits` access to `any`; this predicate restores a safe type.
const hasHits = (result: object): result is { hits: ArticleRecord[] } =>
  "hits" in result;

export function isAlgoliaSearchConfigured(): boolean {
  return Boolean(
    env.NEXT_PUBLIC_ALGOLIA_APP_ID && env.NEXT_PUBLIC_ALGOLIA_SEARCH_API_KEY,
  );
}

// The Algolia record's own `authors` name strings are a denormalized copy
// that goes stale on a person rename until the next reindex; `authorIds`
// is the stable reference, resolved against live Sanity data via
// `authorsById`. Falls back to the stale name if hydration is unavailable
// (offline, or a lookup miss) so a record with no matching id still renders.
function resolveHitAuthors(
  record: ArticleRecord,
  authorsById: ReadonlyMap<string, SearchAuthorLookup>,
): ContentHitAuthor[] {
  const ids = record.authorIds ?? [];
  const names = record.authors ?? [];
  return ids.map((id, index) => {
    const hydrated = authorsById.get(id);
    return hydrated
      ? { _id: id, name: hydrated.name, href: hydrated.href }
      : { _id: id, name: names[index] ?? id };
  });
}

export function mapArticleRecordToContentHit(
  record: ArticleRecord,
  authorsById: ReadonlyMap<string, SearchAuthorLookup>,
): ContentHit | null {
  if (!record.title || !record.slug) {
    return null;
  }
  const href = buildArticlePath({
    articleType: record.articleType,
    slug: record.slug,
    sectionSlug: record.sectionSlug,
    podcastSeriesSlug: record.podcastSeriesSlug,
  });
  if (!href) {
    return null;
  }
  return {
    objectID: record.objectID,
    title: record.title,
    slug: record.slug,
    href,
    ...(record.dek ? { dek: record.dek } : {}),
    ...(record.heroImage
      ? {
          image: {
            src: record.heroImage,
            alt: record.heroImageAlt ?? "",
            width: ALGOLIA_LIST_IMAGE_SIZE,
            height: ALGOLIA_LIST_IMAGE_SIZE,
          },
        }
      : {}),
    authors: resolveHitAuthors(record, authorsById),
    ...(record.publicationDate ? { publishedAt: record.publicationDate } : {}),
    ...(record.articleType ? { articleType: record.articleType } : {}),
  };
}

/**
 * InstantSearch client for Algolia-backed list pages. Wraps the lite client so
 * raw `ArticleRecord` hits reach the shared list UI as `ContentHit`s; records
 * that cannot render (no title/slug) are dropped rather than failing the page.
 */
export function createAlgoliaSearchClient(): ContentSearchClient {
  const client = liteClient(
    env.NEXT_PUBLIC_ALGOLIA_APP_ID ?? "",
    env.NEXT_PUBLIC_ALGOLIA_SEARCH_API_KEY ?? "",
  );

  const search = async (requests: Parameters<(typeof client)["search"]>[0]) => {
    const { results } = await client.search<ArticleRecord>(requests);
    const authorIds = [
      ...new Set(
        results.flatMap((result) =>
          hasHits(result)
            ? result.hits.flatMap((hit) => hit.authorIds ?? [])
            : [],
        ),
      ),
    ];
    // A hydration failure (offline, API error) shouldn't break the whole
    // results list — `mapArticleRecordToContentHit` falls back to the
    // record's own name string per author when its id isn't in the map.
    const authorsById = await fetchAuthorLookup(authorIds).catch(
      () => new Map<string, SearchAuthorLookup>(),
    );
    const mapped = results.map((result) =>
      hasHits(result)
        ? {
            ...result,
            hits: result.hits.flatMap((hit) => {
              const contentHit = mapArticleRecordToContentHit(hit, authorsById);
              return contentHit ? [{ ...hit, ...contentHit }] : [];
            }),
          }
        : result,
    );
    return { results: mapped };
  };

  return { ...client, search };
}
