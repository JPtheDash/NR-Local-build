import { MAGAZINE_ISSUE_HUB_QUERY } from "@nr/sanity/queries";

import type { RequestFetchOptions } from "@/sanity/live";
import { sanityFetch } from "@/sanity/live";

export async function getMagazineIssueHub(
  slug: string,
  { perspective, stega }: RequestFetchOptions,
) {
  "use cache: remote";

  const { data } = await sanityFetch({
    query: MAGAZINE_ISSUE_HUB_QUERY,
    params: { slug },
    perspective,
    stega,
  });

  return data;
}
