import { AUTHOR_LISTING_AUTHORS_QUERY } from "@nr/sanity/queries";
import type { AUTHOR_LISTING_AUTHORS_QUERY_RESULT } from "@nr/sanity/types";

import { sanityFetch } from "@/sanity/live";

/**
 * A carousel's worth of the listing. Every card costs one
 * AUTHOR_LATEST_ARTICLES_QUERY, so the roster is capped rather than walked in
 * full the way the paged /authors listing walks it.
 */
const AUTHOR_LISTING_AUTHORS_LIMIT = 24;

/** The /authors listing, shaped like an author package's curated authors. */
export async function fetchAuthorListingAuthors(): Promise<AUTHOR_LISTING_AUTHORS_QUERY_RESULT> {
  "use cache: remote";

  const { data } = await sanityFetch({
    query: AUTHOR_LISTING_AUTHORS_QUERY,
    params: { end: AUTHOR_LISTING_AUTHORS_LIMIT },
    perspective: "published",
    stega: false,
  });

  return data;
}
