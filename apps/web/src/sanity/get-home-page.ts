import { ACTIVE_HOME_PAGE_QUERY } from "@nr/sanity/queries";
import type { ACTIVE_HOME_PAGE_QUERY_RESULT } from "@nr/sanity/types";

import type { RequestFetchOptions } from "@/sanity/live";
import { sanityFetch } from "@/sanity/live";

export async function getHomePage({
  perspective,
  stega,
}: RequestFetchOptions): Promise<ACTIVE_HOME_PAGE_QUERY_RESULT> {
  "use cache: remote";

  const { data } = await sanityFetch({
    query: ACTIVE_HOME_PAGE_QUERY,
    perspective,
    stega,
  });

  return data;
}
