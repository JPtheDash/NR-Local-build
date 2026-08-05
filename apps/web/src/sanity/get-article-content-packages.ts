import { unstable_rethrow } from "next/navigation";

import { ARTICLE_CONTENT_PACKAGES_QUERY } from "@nr/sanity/queries";

import type {
  ArticleContentPackageHeadings,
  ArticleContentPackagesData,
  ArticleForContentPackages,
} from "@/sanity/map-article-content-packages";
import {
  getTopicIds,
  resolveArticleContentPackages,
} from "@/sanity/map-article-content-packages";
import type { RequestFetchOptions } from "@/sanity/live";
import { sanityFetch } from "@/sanity/live";

// Generous per-slice buffer: the pool needs 26 unique articles across three
// packages (see map-article-content-packages.ts), and some candidates get
// filtered out downstream (e.g. missing an image).
const POOL_SIZE_PER_SLICE = 30;

// Bounds the related-content query to recent articles (see recentContentFilter
// in queries.ts) instead of scanning the full archive. All branches already
// order by recency, so this shouldn't change which articles get selected.
const RECENT_CONTENT_LOOKBACK_YEARS = 3;

function getRecentCutoff(): string {
  const cutoff = new Date();
  cutoff.setFullYear(cutoff.getFullYear() - RECENT_CONTENT_LOOKBACK_YEARS);
  return cutoff.toISOString();
}

const emptyArticleContentPackagesData: ArticleContentPackagesData = {
  highDensity: null,
  standardCard: null,
  stickyAd: null,
  topicList: null,
};

/** Cached Sanity fetch for the article page's auto-populated content packages (NR-464). */
export async function getArticleContentPackages(
  article: ArticleForContentPackages,
  headings: ArticleContentPackageHeadings,
  { perspective, stega }: RequestFetchOptions,
): Promise<ArticleContentPackagesData> {
  "use cache: remote";

  try {
    const { data } = await sanityFetch({
      query: ARTICLE_CONTENT_PACKAGES_QUERY,
      params: {
        articleId: article._id,
        topicIds: getTopicIds(article),
        tags: (article.tags ?? []).flatMap((tag) =>
          tag?.value ? [tag.value] : [],
        ),
        sectionId: article.section?._id ?? null,
        poolSize: POOL_SIZE_PER_SLICE,
        recentCutoff: getRecentCutoff(),
      },
      perspective,
      stega,
    });

    return resolveArticleContentPackages(data, headings);
  } catch (error) {
    // Swallowing the prerender-abort rejection from auth()/cookies() would
    // bake an empty section into the static shell instead of a dynamic hole.
    unstable_rethrow(error);
    // eslint-disable-next-line no-console -- surfacing an otherwise-silent fetch failure
    console.error("Article content packages resolution failed.", {
      articleId: article._id,
      error,
    });
    return emptyArticleContentPackagesData;
  }
}

/**
 * Client-callable entry point for the same fetch: the article page binds the
 * article/headings/fetchOptions server-side and hands this bound action to a
 * client component, which only invokes it once the content packages section
 * scrolls into view — deferring the query itself, not just its rendering.
 */
export async function fetchArticleContentPackagesAction(
  article: ArticleForContentPackages,
  headings: ArticleContentPackageHeadings,
  fetchOptions: RequestFetchOptions,
): Promise<ArticleContentPackagesData> {
  "use server";

  return getArticleContentPackages(article, headings, fetchOptions);
}
