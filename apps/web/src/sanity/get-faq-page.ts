import { ACTIVE_FAQ_PAGE_QUERY } from "@nr/sanity/queries";
import type { ACTIVE_FAQ_PAGE_QUERY_RESULT } from "@nr/sanity/types";

import type { RequestFetchOptions } from "@/sanity/live";
import { sanityFetch } from "@/sanity/live";

export async function getFaqPage({
  perspective,
  stega,
}: RequestFetchOptions): Promise<ACTIVE_FAQ_PAGE_QUERY_RESULT> {
  "use cache: remote";

  const { data } = await sanityFetch({
    query: ACTIVE_FAQ_PAGE_QUERY,
    perspective,
    stega,
  });

  return data;
}
