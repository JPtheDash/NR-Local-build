import { CHECKOUT_DAISY_CHAIN_BY_ID_QUERY } from "@nr/sanity/queries";
import type { CHECKOUT_DAISY_CHAIN_BY_ID_QUERY_RESULT } from "@nr/sanity/types";

import type { RequestFetchOptions } from "@/sanity/live";
import { sanityFetch } from "@/sanity/live";

export async function getCheckoutDaisyChain({
  perspective,
  stega,
  id,
}: RequestFetchOptions & {
  id: string;
}): Promise<CHECKOUT_DAISY_CHAIN_BY_ID_QUERY_RESULT> {
  "use cache: remote";

  const { data } = await sanityFetch({
    query: CHECKOUT_DAISY_CHAIN_BY_ID_QUERY,
    params: { id },
    perspective,
    stega,
  });

  return data;
}
