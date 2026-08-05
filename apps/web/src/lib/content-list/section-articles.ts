import {
  SECTION_ARTICLES_PAGE_OLDEST_QUERY,
  SECTION_ARTICLES_PAGE_QUERY,
} from "@nr/sanity/queries";

import type { ContentListPageOptions } from "@/lib/content-list/list-paging";
import { toGroqMatchTerm } from "@/lib/content-list/list-paging";
import type { ContentListSort } from "@/lib/content-list/request-schema";
import type { ContentListPage } from "@/lib/content-search/types";
import { mapArticleListItems } from "@/sanity/map-article-list-item";
import { sanityFetch } from "@/sanity/live";

type SectionArticlesPageOptions = ContentListPageOptions &
  Readonly<{ sectionId: string; sort: ContentListSort }>;

export async function fetchSectionArticlesPage({
  sectionId,
  query,
  page,
  hitsPerPage,
  sort,
}: SectionArticlesPageOptions): Promise<ContentListPage> {
  "use cache: remote";

  const offset = page * hitsPerPage;
  const { data } = await sanityFetch({
    query:
      sort === "oldest"
        ? SECTION_ARTICLES_PAGE_OLDEST_QUERY
        : SECTION_ARTICLES_PAGE_QUERY,
    params: {
      sectionId,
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
