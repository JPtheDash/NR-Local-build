import type { ArticleCardProjection } from "@nr/sanity/fragment-types";

import type { ArticleListCardProps } from "@/components/ArticleListCard/ArticleListCard";
import type { ContentHitImage } from "@/lib/content-search/types";
import { sanityImageToProps } from "@/sanity/image";
import { mapArticleCardBase } from "@/sanity/map-article-card";

const HUB_LIST_IMAGE_BOX = { width: 160, height: 160 } as const;

type HubArticle = ArticleCardProjection & {
  publicationDate?: string | null;
};

export type ArticleListCard = Omit<ArticleListCardProps, "actionsSlot">;

const toContentHitImage = (
  image: ReturnType<typeof sanityImageToProps>,
): ContentHitImage | undefined =>
  image &&
  typeof image.src === "string" &&
  image.width != null &&
  image.height != null
    ? {
        src: image.src,
        alt: image.alt,
        width: Number(image.width),
        height: Number(image.height),
        ...(image.blurDataURL ? { blurDataURL: image.blurDataURL } : {}),
      }
    : undefined;

export function mapArticleListCard(
  article: HubArticle,
): ArticleListCard | null {
  const base = mapArticleCardBase(article);
  if (!base) {
    return null;
  }

  const image = toContentHitImage(
    sanityImageToProps(article.heroImage, HUB_LIST_IMAGE_BOX),
  );

  return {
    articleId: base.id,
    title: base.title,
    href: base.href,
    authors: base.authors,
    ...(image ? { image } : {}),
    ...(article.publicationDate
      ? { publishedAt: article.publicationDate }
      : {}),
  };
}

export function mapArticleListCards(
  articles: readonly (HubArticle | null)[] | null | undefined,
): ArticleListCard[] {
  return (articles ?? []).flatMap((article) => {
    if (!article) {
      return [];
    }
    const card = mapArticleListCard(article);
    return card ? [card] : [];
  });
}
