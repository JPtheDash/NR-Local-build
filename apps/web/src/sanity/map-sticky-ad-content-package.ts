import { stegaClean } from "next-sanity";

import type {
  StickyAdContentPackageItem,
  StickyAdContentPackageProps,
} from "@/components/StickyAdContentPackage/StickyAdContentPackage";
import { sanityImageToProps } from "@/sanity/image";
import { mapArticleCardBase } from "@/sanity/map-article-card";
import { STICKY_AD_ARTICLES_PER_TOPIC } from "@nr/sanity/queries";
import type { ACTIVE_HOME_PAGE_QUERY_RESULT } from "@nr/sanity/types";

type ContentPackage = NonNullable<
  NonNullable<ACTIVE_HOME_PAGE_QUERY_RESULT>["contentPackages"]
>[number];

type StickyAdContentPackageData = Extract<
  ContentPackage,
  { _type: "stickyAdContentPackage" }
>;

type Article = NonNullable<
  StickyAdContentPackageData["articlesByTopic"]
>[number]["articles"][number];

const imageBox = { width: 400, height: 225 } as const;

export type StickyAdArticleSource = Pick<
  Article,
  "_id" | "title" | "slug" | "byline" | "heroImage"
>;

export function mapStickyAdArticle(
  article: StickyAdArticleSource,
): StickyAdContentPackageItem | null {
  const base = mapArticleCardBase(article);
  if (!base) {
    return null;
  }
  const image = sanityImageToProps(article.heroImage, imageBox);
  if (!image) {
    return null;
  }
  return {
    authors: base.authors,
    href: base.href,
    id: base.id,
    image,
    title: base.title,
  };
}

export function mapStickyAdContentPackage(
  contentPackage: StickyAdContentPackageData,
): StickyAdContentPackageProps | null {
  const label = stegaClean(contentPackage.sectionHeader ?? "").trim();
  if (!label) {
    return null;
  }

  const allArticles = (contentPackage.articlesByTopic ?? []).flatMap(
    (cat) => cat.articles,
  );
  const seen = new Set<string>();
  const topArticles = allArticles
    .filter((article) => {
      if (seen.has(article._id)) {
        return false;
      }
      seen.add(article._id);
      return true;
    })
    .toSorted((a, b) =>
      (b.publicationDate ?? "").localeCompare(a.publicationDate ?? ""),
    )
    .slice(0, STICKY_AD_ARTICLES_PER_TOPIC);

  const items = topArticles.flatMap((article) => {
    const mapped = mapStickyAdArticle(article);
    return mapped ? [mapped] : [];
  });

  if (items.length === 0) {
    return null;
  }

  return { items, label };
}
