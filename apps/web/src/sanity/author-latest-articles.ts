import { AUTHOR_LATEST_ARTICLES_QUERY } from "@nr/sanity/queries";
import type { AUTHOR_LATEST_ARTICLES_QUERY_RESULT } from "@nr/sanity/types";

import { sanityFetch } from "@/sanity/live";

export type AuthorLatestArticle = AUTHOR_LATEST_ARTICLES_QUERY_RESULT[number];

/** Each author's latest articles, keyed by person `_id`. */
export type AuthorLatestArticles = Readonly<
  Record<string, AuthorLatestArticle[]>
>;

async function fetchOneAuthorLatestArticles(
  authorId: string,
): Promise<AuthorLatestArticle[]> {
  const { data } = await sanityFetch({
    query: AUTHOR_LATEST_ARTICLES_QUERY,
    params: { authorId },
    perspective: "published",
    stega: false,
  });

  return data;
}

/**
 * The latest articles for each of `ids`, as one small index-backed query per
 * author run concurrently — see AUTHOR_LATEST_ARTICLES_QUERY.
 *
 * A single shared window over the whole author set was tried first and was both
 * slower and incomplete: a section's recent output is dominated by a few
 * prolific writers, so everyone else was crowded out to one or two articles.
 * Asking per author is what makes each card's three links independent of how
 * often the writer beside them publishes.
 *
 * Cached per author set, not per author: one remote-cache entry per package.
 * Per-author entries meant N parallel remote-cache fills during prerender,
 * which blew Next's 50s cache-fill budget on Vercel (USE_CACHE_TIMEOUT).
 */
export async function fetchAuthorLatestArticles(
  ids: readonly string[],
): Promise<AuthorLatestArticles> {
  "use cache: remote";

  const uniqueIds = [...new Set(ids)];
  const articles = await Promise.all(
    uniqueIds.map((id) => fetchOneAuthorLatestArticles(id)),
  );

  return Object.fromEntries(
    uniqueIds.map((id, index) => [id, articles[index]]),
  );
}
