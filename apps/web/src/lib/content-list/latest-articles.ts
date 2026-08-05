import { cacheLife } from "next/cache";

import { LATEST_ARTICLES_PAGE_QUERY } from "@nr/sanity/queries";

import type { ContentListPageOptions } from "@/lib/content-list/list-paging";
import { toGroqMatchTerm } from "@/lib/content-list/list-paging";
import type { ContentListPage } from "@/lib/content-search/types";
import { mapArticleListItems } from "@/sanity/map-article-list-item";
import { sanityFetch } from "@/sanity/live";

export async function fetchLatestArticlesPage({
  query,
  page,
  hitsPerPage,
}: ContentListPageOptions): Promise<ContentListPage> {
  "use cache: remote";
  cacheLife("minutes");

  const offset = page * hitsPerPage;
  const { data } = await sanityFetch({
    query: LATEST_ARTICLES_PAGE_QUERY,
    params: {
      q: toGroqMatchTerm(query),
      offset,
      end: offset + hitsPerPage,
    },
    perspective: "published",
    stega: false,
  });

  const hits = mapArticleListItems(data.items);
  return {
    hits,
    page,
    nbPages: Math.max(1, Math.ceil(data.total / hitsPerPage)),
    nbHits: data.total,
    hitsPerPage,
  };
}
