import { AUTHOR_BIO_PAGE_QUERY } from "@nr/sanity/queries";
import type { AUTHOR_BIO_PAGE_QUERY_RESULT } from "@nr/sanity/types";

import type { RequestFetchOptions } from "@/sanity/live";
import { sanityFetch } from "@/sanity/live";

export async function getAuthorBioPage(
  slug: string,
  { perspective, stega }: RequestFetchOptions,
): Promise<AUTHOR_BIO_PAGE_QUERY_RESULT> {
  "use cache: remote";

  const { data } = await sanityFetch({
    query: AUTHOR_BIO_PAGE_QUERY,
    params: { slug },
    perspective,
    stega,
  });

  return data;
}
