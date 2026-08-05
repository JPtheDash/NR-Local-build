import { RECOMMENDED_ARTICLE_BY_ID_QUERY } from "@nr/sanity/queries";
import { cacheLife } from "next/cache";

import { sanityFetch } from "@/sanity/live";

export async function getPublishedRecommendedArticle(articleId: string) {
  "use cache: remote";
  cacheLife("hours");

  const { data } = await sanityFetch({
    query: RECOMMENDED_ARTICLE_BY_ID_QUERY,
    params: { id: articleId },
    perspective: "published",
    stega: false,
  });

  return data;
}
