import { ARTICLE_STAGE_SLUGS } from "@nr/sanity/article-workflow";
import type { ArticleType } from "@nr/sanity/lib/article/article-type";

import { buildArticleUrl } from "@/lib/articles/article-url";

type LinkInput = {
  articleId: string;
  slug: string | null;
  articleType: ArticleType | null;
  sectionSlug: string | null;
  podcastSeriesSlug: string | null;
  newStatus: string;
};

type ArticleLinks = {
  studioUrl: string;
  liveUrl: string | null;
};

export const buildArticleLinks = (
  {
    articleId,
    slug,
    articleType,
    sectionSlug,
    podcastSeriesSlug,
    newStatus,
  }: LinkInput,
  siteUrl: string,
): ArticleLinks => {
  const base = siteUrl.replace(/\/$/, "");
  const isPublished = newStatus === ARTICLE_STAGE_SLUGS.published;
  return {
    studioUrl: `${base}/studio/intent/edit/id=${articleId};type=article`,
    liveUrl:
      isPublished && slug
        ? buildArticleUrl(siteUrl, {
            articleType,
            slug,
            sectionSlug,
            podcastSeriesSlug,
          })
        : null,
  };
};
