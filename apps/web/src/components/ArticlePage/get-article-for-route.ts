import { ARTICLE_QUERY } from "@nr/sanity/queries";
import type { LivePerspective } from "next-sanity/live";

import { sanityFetch } from "@/sanity/live";

export async function getArticleForRoute(
  slug: string,
  perspective: LivePerspective,
  stega: boolean,
) {
  "use cache: remote";

  const { data: article } = await sanityFetch({
    query: ARTICLE_QUERY,
    params: { slug },
    perspective,
    stega,
  });
  return article;
}

export type ArticleForRoute = NonNullable<
  Awaited<ReturnType<typeof getArticleForRoute>>
>;

export const ARTICLE_SLUG_SENTINEL = "__dummy_article__";
