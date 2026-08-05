import {
  SECTION_AUTHOR_REFS_QUERY,
  SECTION_AUTHORS_BY_IDS_QUERY,
} from "@nr/sanity/queries";

import type { SectionAuthorsPage } from "@/lib/section-authors/types";
import { fetchAuthorLatestArticles } from "@/sanity/author-latest-articles";
import { sanityImageToProps } from "@/sanity/image";
import { sanityFetch } from "@/sanity/live";
import { mapSectionAuthors } from "@/sanity/map-section-authors";

/**
 * How many of the section's articles one page of Our Voices walks. Authors come
 * from bylines, and a section's recent output is dominated by a few prolific
 * writers, so the window has to be wide to keep turning up new names — a
 * 24-article window adds barely one author per page after the first.
 */
export const ARTICLES_PER_AUTHORS_PAGE = 250;

/**
 * The carousel covers the authors of the section's most recent stories, not its
 * entire archive. Without this it would keep requesting pages across a 70-year,
 * 16k-article section long after it had stopped finding anyone new.
 */
export const MAX_SCANNED_ARTICLES = 2000;

export async function fetchSectionAuthorsPage(
  sectionId: string,
  page: number,
): Promise<SectionAuthorsPage> {
  "use cache: remote";

  const offset = page * ARTICLES_PER_AUTHORS_PAGE;
  const end = Math.min(
    offset + ARTICLES_PER_AUTHORS_PAGE,
    MAX_SCANNED_ARTICLES,
  );

  if (offset >= end) {
    return { authors: [], page, hasMore: false };
  }

  const { data } = await sanityFetch({
    query: SECTION_AUTHOR_REFS_QUERY,
    params: { sectionId, offset, end },
    perspective: "published",
    stega: false,
  });

  // Byline order across the window is the recency order the carousel wants,
  // and the hydrating query returns documents in its own order — so the ids
  // drive the final ordering rather than that response.
  const orderedIds = [
    ...new Set(data.articles.flatMap((article) => article.authorIds ?? [])),
  ];

  const hasMore = end < Math.min(data.total, MAX_SCANNED_ARTICLES);
  if (orderedIds.length === 0) {
    return { authors: [], page, hasMore };
  }

  // Independent given the ids, so the article window costs no extra round trip.
  const [{ data: people }, latestArticles] = await Promise.all([
    sanityFetch({
      query: SECTION_AUTHORS_BY_IDS_QUERY,
      params: { ids: orderedIds },
      perspective: "published",
      stega: false,
    }),
    fetchAuthorLatestArticles(orderedIds),
  ]);

  return {
    authors: mapSectionAuthors(
      orderedIds,
      people,
      latestArticles,
      sanityImageToProps,
    ),
    page,
    hasMore,
  };
}
