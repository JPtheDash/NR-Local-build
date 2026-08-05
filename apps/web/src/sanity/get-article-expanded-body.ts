import { ARTICLE_EXPANDED_BODY_QUERY } from "@nr/sanity/queries";
import type { ARTICLE_EXPANDED_BODY_QUERY_RESULT } from "@nr/sanity/types";

import { sanityFetch } from "@/sanity/live";

export type ArticleExpandedBody =
  NonNullable<ARTICLE_EXPANDED_BODY_QUERY_RESULT>;

/**
 * The shared, viewer-independent half of inline expansion: the paywall
 * decision happens per request in the action on top of this cached payload.
 */
export async function getArticleExpandedBody(
  articleId: string,
): Promise<ARTICLE_EXPANDED_BODY_QUERY_RESULT> {
  "use cache: remote";

  const { data } = await sanityFetch({
    query: ARTICLE_EXPANDED_BODY_QUERY,
    params: { articleId },
    perspective: "published",
    stega: false,
  });

  return data;
}
