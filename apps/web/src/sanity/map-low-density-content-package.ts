import { stegaClean } from "next-sanity";

import type { LowDensityContentPackageItem } from "@/components/LowDensityContentPackage/low-density-content-package-types";
import type { ACTIVE_HOME_PAGE_QUERY_RESULT } from "@nr/sanity/types";

import type { sanityImageToProps } from "@/sanity/image";
import {
  mapAuthorCardBase,
  mapAuthorCardImage,
} from "@/sanity/map-author-card";
import { mapArticleCardBase } from "@/sanity/map-article-card";
import { mapVideoArticleCard } from "@/sanity/map-video-article-card";

type ContentPackage = NonNullable<
  NonNullable<ACTIVE_HOME_PAGE_QUERY_RESULT>["contentPackages"]
>[number];

// Structural, not the Home Page union member: every page sharing
// `lowDensityContentPackageProjection` maps through here.
export type LowDensityContentPackageData = Pick<
  Extract<ContentPackage, { _type: "lowDensityContentPackage" }>,
  | "featuredItems"
  | "packageVariant"
  | "sectionLabel"
  | "taxonomyTagValues"
  | "visibleSectionRefs"
  | "visibleTopicRefs"
>;

/**
 * The most items a package renders when its slots are filled dynamically —
 * "up to 4 total" in the Filters field's description. Manual selections are
 * never truncated to it: an editor who picks more than four gets all of them,
 * and backfill only tops up what they left unfilled.
 */
const dynamicSlotTotal = 4;

// Only the reference-backed article variants take filters; author and image &
// text packages hide the field entirely (skipLowDensityFilters).
const filterableVariants = new Set(["magazineCards", "mediaCard"]);

type FeaturedItem = NonNullable<
  LowDensityContentPackageData["featuredItems"]
>[number];

type ArticleItem = Extract<FeaturedItem, { _type: "article" }>;

// Backfill articles come from the dynamic queries, whose projection carries
// the card fields but no `_type` discriminant.
export type LowDensityArticleSource = Omit<ArticleItem, "_type">;
type PersonItem = Extract<FeaturedItem, { _type: "person" }>;

export type BuildImage = typeof sanityImageToProps;

const articleBox = { width: 300, height: 200 } as const;
const authorBox = { width: 80, height: 80 } as const;

function mapArticleToMagazineItem(
  article: LowDensityArticleSource,
  buildImage: BuildImage,
): LowDensityContentPackageItem | null {
  const base = mapArticleCardBase(article);
  if (!base) {
    return null;
  }
  const image = buildImage(article.heroImage, articleBox);
  if (!image) {
    return null;
  }
  return {
    id: base.id,
    kind: "magazine",
    authors: [...base.authors],
    image,
    link: { href: base.href },
    title: base.title,
  };
}

function mapPersonToAuthorItem(
  person: PersonItem,
): LowDensityContentPackageItem | null {
  const base = mapAuthorCardBase(person);
  if (!base) {
    return null;
  }

  const image = mapAuthorCardImage(person, authorBox);
  if (!image) {
    return null;
  }

  return {
    id: base.id,
    kind: "author",
    authors: [base.bylineAuthor],
    image,
    link: { href: base.href },
    title: base.name,
  };
}

function mapVideoArticleToMediaItem(
  article: LowDensityArticleSource,
  buildImage: BuildImage,
): LowDensityContentPackageItem | null {
  const video = mapVideoArticleCard(article, buildImage);
  if (!video) {
    return null;
  }

  return {
    id: video.articleId,
    kind: "media",
    articleId: video.articleId,
    orientation: video.orientation,
    thumbnail: video.thumbnail,
    videoSrc: video.videoSrc,
    ...(video.durationLabel ? { durationLabel: video.durationLabel } : {}),
    ...(video.videoTitle ? { videoTitle: video.videoTitle } : {}),
  };
}

export type MappedLowDensityContentPackage = Readonly<{
  items: LowDensityContentPackageItem[];
  label: string;
}>;

/**
 * The editor's selections first, then enough backfill to reach the four-slot
 * total. Backfill is deduped against the selections by article id before
 * mapping so a manually promoted article the filters also match does not take
 * a slot twice, and so an unmappable backfill article does not leave a gap the
 * next one could have filled.
 */
function mapArticles(
  rawItems: readonly FeaturedItem[],
  dynamicArticles: readonly LowDensityArticleSource[],
  mapArticle: (
    article: LowDensityArticleSource,
  ) => LowDensityContentPackageItem | null,
): LowDensityContentPackageItem[] {
  const selected = rawItems.filter(
    (item): item is ArticleItem => item._type === "article",
  );
  const items = selected.flatMap((item) => mapArticle(item) ?? []);

  const openSlots = dynamicSlotTotal - items.length;
  if (openSlots <= 0 || dynamicArticles.length === 0) {
    return items;
  }

  const selectedIds = new Set(selected.map((item) => item._id));
  const backfill = dynamicArticles
    .filter((article) => !selectedIds.has(article._id))
    .flatMap((article) => mapArticle(article) ?? [])
    .slice(0, openSlots);

  return [...items, ...backfill];
}

function dedupeItemsById(
  items: LowDensityContentPackageItem[],
): LowDensityContentPackageItem[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.id)) {
      return false;
    }
    seen.add(item.id);
    return true;
  });
}

/**
 * How many slots backfill may fill for this package, or 0 when it takes no
 * backfill. Counts raw selections rather than mapped items so the answer does
 * not depend on images resolving — the fetch it gates happens first.
 */
export function lowDensityDynamicSlotCount(
  contentPackage: LowDensityContentPackageData,
): number {
  const variant = stegaClean(contentPackage.packageVariant ?? "").trim();
  if (!filterableVariants.has(variant)) {
    return 0;
  }

  const selected = contentPackage.featuredItems?.length ?? 0;
  return Math.max(dynamicSlotTotal - selected, 0);
}

export function mapLowDensityContentPackage(
  contentPackage: LowDensityContentPackageData,
  buildImage: BuildImage,
  dynamicArticles: readonly LowDensityArticleSource[] = [],
): MappedLowDensityContentPackage | null {
  if (!contentPackage.sectionLabel) {
    return null;
  }

  const rawItems = contentPackage.featuredItems ?? [];
  const variant = stegaClean(contentPackage.packageVariant ?? "").trim();

  let items: LowDensityContentPackageItem[];

  switch (variant) {
    case "magazineCards":
      items = mapArticles(rawItems, dynamicArticles, (article) =>
        mapArticleToMagazineItem(article, buildImage),
      );
      break;
    case "authorCards":
      items = rawItems.flatMap((item) =>
        item._type === "person" ? (mapPersonToAuthorItem(item) ?? []) : [],
      );
      break;
    case "mediaCard":
      items = mapArticles(rawItems, dynamicArticles, (article) =>
        mapVideoArticleToMediaItem(article, buildImage),
      );
      break;
    default:
      return null;
  }

  items = dedupeItemsById(items);

  if (items.length === 0) {
    return null;
  }

  return { items, label: contentPackage.sectionLabel };
}
