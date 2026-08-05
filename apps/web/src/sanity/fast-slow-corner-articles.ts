import { stegaClean } from "next-sanity";

import { FAST_SLOW_CORNER_ARTICLES_QUERY } from "@nr/sanity/queries";
import type { FAST_SLOW_CORNER_ARTICLES_QUERY_RESULT } from "@nr/sanity/types";

import { sanityFetch } from "@/sanity/live";

export type FastSlowCornerArticle =
  FAST_SLOW_CORNER_ARTICLES_QUERY_RESULT[number];

/** The one field of the package projection this fetch reads. */
type CornerSectionSource = Readonly<{
  visibleCornerSectionRef?: string | null;
}>;

/**
 * The corner section to ask for, extracted outside
 * `fetchFastSlowCornerArticles`' cache boundary so its key is one id rather
 * than every article field the package projection carries — the same reason
 * `highDensityFiltersBySlot` is resolved before its fetch.
 *
 * ACTIVE_HOME_PAGE_QUERY only sets `visibleCornerSectionRef` when the section
 * is not hidden on the frontend, and that is the only place the guard lives.
 *
 * `_ref` values are on @sanity/client's stega denylist so this arrives clean
 * today; the clean stays because a non-denylisted value would silently match
 * nothing rather than fail, which is how the tag backfill emptied in
 * Presentation.
 */
export function cornerSectionId(
  contentPackage: CornerSectionSource,
): string | null {
  return (
    stegaClean(contentPackage.visibleCornerSectionRef ?? "").trim() || null
  );
}

/**
 * The corner column's three articles, fetched with the section id bound as a
 * param — see FAST_SLOW_CORNER_ARTICLES_QUERY.
 *
 * One remote-cache entry per package, keyed on that id alone. A single query,
 * so there is none of the per-item fan-out that blew Next's 50s cache-fill
 * budget on Vercel for the author packages (USE_CACHE_TIMEOUT).
 */
export async function fetchFastSlowCornerArticles(
  sectionId: string | null,
): Promise<FastSlowCornerArticle[]> {
  "use cache: remote";

  if (sectionId == null) {
    return [];
  }

  const { data } = await sanityFetch({
    query: FAST_SLOW_CORNER_ARTICLES_QUERY,
    params: { cornerSectionId: sectionId },
    perspective: "published",
    stega: false,
  });

  return data;
}
