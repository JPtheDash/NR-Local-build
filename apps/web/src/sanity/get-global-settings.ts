import type { GLOBAL_SETTINGS_QUERY_RESULT } from "@nr/sanity/types";
import type { RequestFetchOptions } from "@/sanity/live";
import { sanityFetch } from "@/sanity/live";
import { GLOBAL_SETTINGS_QUERY } from "@nr/sanity/queries";

/** Cached Sanity fetch for global settings. Draft perspective/stega are resolved outside this boundary. */
export async function getGlobalSettings({
  perspective,
  stega,
}: RequestFetchOptions): Promise<GLOBAL_SETTINGS_QUERY_RESULT> {
  "use cache: remote";

  const { data } = await sanityFetch({
    query: GLOBAL_SETTINGS_QUERY,
    perspective,
    stega,
  });

  return data;
}
