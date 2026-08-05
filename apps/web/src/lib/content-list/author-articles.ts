import { AUTHOR_ARTICLES_PAGE_QUERY } from "@nr/sanity/queries";

import type { ContentListPageOptions } from "@/lib/content-list/list-paging";
import { toGroqMatchTerm } from "@/lib/content-list/list-paging";
import type { ContentListPage } from "@/lib/content-search/types";
import { mapArticleListItems } from "@/sanity/map-article-list-item";
import { sanityFetch } from "@/sanity/live";

type AuthorArticlesPageOptions = ContentListPageOptions &
  Readonly<{ authorId: string }>;

export async function fetchAuthorArticlesPage({
  authorId,
  query,
  page,
  hitsPerPage,
}: AuthorArticlesPageOptions): Promise<ContentListPage> {
  "use cache: remote";

  const offset = page * hitsPerPage;
  const { data } = await sanityFetch({
    query: AUTHOR_ARTICLES_PAGE_QUERY,
    params: {
      authorId,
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
