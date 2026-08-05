import {
  isPodcastArticle,
  isVideoArticle,
} from "../article/article-type-guards";
import type { ArticleType } from "../article/article-type";

export type ArticlePathInput = Readonly<{
  articleType: ArticleType | null | undefined;
  slug: string;
  sectionSlug?: string | null;
  podcastSeriesSlug?: string | null;
}>;

export const buildArticlePath = ({
  articleType,
  slug,
  sectionSlug,
  podcastSeriesSlug,
}: ArticlePathInput): string | null => {
  const document = { articleType: articleType ?? undefined };

  if (isVideoArticle(document)) {
    return `/videos/${slug}`;
  }

  if (isPodcastArticle(document)) {
    return podcastSeriesSlug ? `/podcasts/${podcastSeriesSlug}/${slug}` : null;
  }

  return sectionSlug ? `/${sectionSlug}/${slug}` : null;
};
