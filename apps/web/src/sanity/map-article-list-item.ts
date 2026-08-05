import { stegaClean } from "next-sanity";

import type {
  ArticleExpandableListItemProjection,
  ArticleListItemProjection,
} from "@nr/sanity/fragment-types";

import type { ContentHit } from "@/lib/content-search/types";
import { sanityImageToProps } from "@/sanity/image";
import {
  mapArticleCardBase,
  mapArticleCardEyebrow,
} from "@/sanity/map-article-card";

// 154px design size at 2x density.
export const LIST_ITEM_IMAGE_SIZE = 308;

/** The section/topic listings add the expandable-row fields; other lists don't. */
type ArticleListItemSource =
  ArticleListItemProjection | ArticleExpandableListItemProjection;

function mapExpandableFields(
  article: ArticleListItemSource,
): Pick<ContentHit, "excerpt" | "accessLevelTitle" | "hasBody"> {
  if (!("hasBody" in article)) {
    return {};
  }

  const excerpt = stegaClean(article.excerpt ?? "").trim();
  const accessLevelTitle = stegaClean(article.accessLevelTitle ?? "").trim();

  return {
    ...(excerpt ? { excerpt } : {}),
    ...(accessLevelTitle ? { accessLevelTitle } : {}),
    ...(article.hasBody == null ? {} : { hasBody: article.hasBody }),
  };
}

export function mapArticleListItem(
  article: ArticleListItemSource,
): ContentHit | null {
  const base = mapArticleCardBase(article);
  if (!base) {
    return null;
  }

  const imageProps = sanityImageToProps(article.heroImage, {
    width: LIST_ITEM_IMAGE_SIZE,
    height: LIST_ITEM_IMAGE_SIZE,
  });
  const dek = stegaClean(article.dek ?? "").trim();
  const eyebrow = mapArticleCardEyebrow(article.topics);

  return {
    objectID: base.id,
    title: base.title,
    slug: base.slug,
    href: base.href,
    authors: base.authors,
    ...(dek ? { dek } : {}),
    ...mapExpandableFields(article),
    ...(eyebrow ? { eyebrow } : {}),
    ...(imageProps && typeof imageProps.src === "string"
      ? {
          image: {
            src: imageProps.src,
            alt: imageProps.alt,
            width: LIST_ITEM_IMAGE_SIZE,
            height: LIST_ITEM_IMAGE_SIZE,
            ...(imageProps.blurDataURL
              ? { blurDataURL: imageProps.blurDataURL }
              : {}),
          },
        }
      : {}),
    ...(article.publicationDate
      ? { publishedAt: article.publicationDate }
      : {}),
  };
}

export function mapArticleListItems(
  articles: readonly ArticleListItemSource[],
): ContentHit[] {
  return articles.flatMap((article) => {
    const hit = mapArticleListItem(article);
    return hit ? [hit] : [];
  });
}
