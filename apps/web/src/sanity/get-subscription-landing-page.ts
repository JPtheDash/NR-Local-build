import { SUBSCRIPTION_LANDING_PAGE_QUERY } from "@nr/sanity/queries";
import type { SUBSCRIPTION_LANDING_PAGE_QUERY_RESULT } from "@nr/sanity/types";

import type { RequestFetchOptions } from "@/sanity/live";
import { sanityFetch } from "@/sanity/live";

export async function getSubscriptionLandingPage({
  perspective,
  stega,
  slug,
}: RequestFetchOptions & {
  slug: string;
}): Promise<SUBSCRIPTION_LANDING_PAGE_QUERY_RESULT> {
  "use cache: remote";

  const { data } = await sanityFetch({
    query: SUBSCRIPTION_LANDING_PAGE_QUERY,
    params: { slug },
    perspective,
    stega,
  });

  return data;
}
