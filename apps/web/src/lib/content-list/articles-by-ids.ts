import { cacheLife } from "next/cache";

import {
  ARTICLE_LIST_ITEMS_BY_IDS_MATCHING_QUERY,
  ARTICLE_LIST_ITEMS_BY_IDS_QUERY,
} from "@nr/sanity/queries";

import type { ContentHit } from "@/lib/content-search/types";
import { toGroqMatchTerm } from "@/lib/content-list/list-paging";
import { mapArticleListItem } from "@/sanity/map-article-list-item";
import { sanityFetch } from "@/sanity/live";

type FetchArticleHitsByIdsOptions = Readonly<{
  ids: readonly string[];
  query?: string;
}>;

/**
 * Hydrates ordered article ids (from Recombee recommendations or saved-article
 * follows) into list hits, preserving the callers' ranking. Ids that no longer
 * resolve to a published article are dropped.
 */
export async function fetchArticleHitsByIds({
  ids,
  query = "",
}: FetchArticleHitsByIdsOptions): Promise<ContentHit[]> {
  // sanityFetch tags its reads via cacheTag(), which requires a "use cache"
  // scope — without this the call throws and Recombee-backed lists silently
  // fall back. Only the id → display-field hydration is cached; the ranking
  // (Recombee) or follow set driving the ids stays per-request.
  "use cache: remote";
  cacheLife("minutes");

  if (ids.length === 0) {
    return [];
  }

  const { data } =
    query === ""
      ? await sanityFetch({
          query: ARTICLE_LIST_ITEMS_BY_IDS_QUERY,
          params: { ids: [...ids] },
          perspective: "published",
          stega: false,
        })
      : await sanityFetch({
          query: ARTICLE_LIST_ITEMS_BY_IDS_MATCHING_QUERY,
          params: { ids: [...ids], q: toGroqMatchTerm(query) },
          perspective: "published",
          stega: false,
        });

  const hitsById = new Map<string, ContentHit>();
  for (const article of data) {
    const hit = mapArticleListItem(article);
    if (hit) {
      hitsById.set(hit.objectID, hit);
    }
  }

  return ids.flatMap((id) => {
    const hit = hitsById.get(id);
    return hit ? [hit] : [];
  });
}
