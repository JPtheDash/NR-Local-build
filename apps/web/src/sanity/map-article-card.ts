import { stegaClean } from "next-sanity";

import type { DekValue } from "@/components/FeaturedHeroCard/FeaturedHeroCard.types";
import type { BylineAuthor } from "@/components/ui/byline/byline";
import type {
  ArticleCardProjection,
  ArticleCardSecondaryProjection,
  TopicProjection,
} from "@nr/sanity/fragment-types";
import { buildArticlePath } from "@nr/sanity/lib/urls/build-article-path";

import { mapAuthors } from "@/sanity/map-authors";

export type ArticleCardBase = Readonly<{
  id: string;
  title: string;
  slug: string;
  href: string;
  authors: BylineAuthor[];
}>;

type ArticleCardSource = Pick<
  ArticleCardProjection | ArticleCardSecondaryProjection,
  "_id" | "title" | "slug" | "articleType" | "section" | "podcastSeries"
> &
  Partial<
    Pick<ArticleCardProjection | ArticleCardSecondaryProjection, "byline">
  >;

export function mapArticleCardBase(
  article: ArticleCardSource,
): ArticleCardBase | null {
  const title = stegaClean(article.title ?? "").trim();
  const slug = stegaClean(article.slug ?? "").trim();
  if (!title || !slug) {
    return null;
  }

  const href = buildArticlePath({
    articleType: article.articleType,
    slug,
    sectionSlug: article.section?.slug,
    podcastSeriesSlug: article.podcastSeries?.slug,
  });
  if (!href) {
    return null;
  }

  return {
    id: article._id,
    title,
    slug,
    href,
    authors: mapAuthors(article.byline),
  };
}

export function mapArticleCardDek(
  article: Pick<ArticleCardProjection, "summaryDek" | "mobileSummaryDek">,
): Readonly<{
  summaryDek?: DekValue;
  mobileSummaryDek?: DekValue;
}> {
  const summaryDek = article.summaryDek ?? [];
  const mobileSummaryDek = article.mobileSummaryDek ?? [];

  return {
    ...(summaryDek.length > 0 ? { summaryDek } : {}),
    ...(mobileSummaryDek.length > 0 ? { mobileSummaryDek } : {}),
  };
}

export function mapArticleCardEyebrow(
  topics: readonly (TopicProjection | null)[] | null | undefined,
): string | undefined {
  const title = topics?.[0]?.title;
  if (!title) {
    return undefined;
  }

  const eyebrow = stegaClean(title).trim();
  return eyebrow || undefined;
}
