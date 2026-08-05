import { stegaClean } from "next-sanity";

import type {
  HighDensityCardItem,
  HighDensityColumn,
  HighDensityContentPackageProps,
  HighDensityFeaturedColumn,
} from "@/components/HighDensityContentPackage/HighDensityContentPackage";
import { highDensityColumnKey } from "@/components/HighDensityContentPackage/high-density-column-key";
import { sanityImageToProps } from "@/sanity/image";
import { mapAuthors } from "@/sanity/map-authors";
import { mapVideoArticleCard } from "@/sanity/map-video-article-card";
import type {
  ACTIVE_HOME_PAGE_QUERY_RESULT,
  DYNAMIC_SLOT_ARTICLES_BY_REFS_QUERY_RESULT,
} from "@nr/sanity/types";
import { buildArticlePath } from "@nr/sanity/lib/urls/build-article-path";

type ContentPackage = NonNullable<
  NonNullable<ACTIVE_HOME_PAGE_QUERY_RESULT>["contentPackages"]
>[number];

export type HighDensityData = Extract<
  ContentPackage,
  { _type: "highDensityContentPackage" }
>;

export type HighDensitySlot = NonNullable<HighDensityData["primarySlot"]>;
export type HighDensitySlots = readonly [
  HighDensitySlot | null,
  HighDensitySlot | null,
  HighDensitySlot | null,
  HighDensitySlot | null,
];
type SlotArticle = NonNullable<HighDensitySlot["standardCardList"]>[number];
type DynamicArticle = DYNAMIC_SLOT_ARTICLES_BY_REFS_QUERY_RESULT[number];
type VideoCardData = NonNullable<HighDensitySlot["videoCard"]>;

export type HighDensitySlotKey =
  "primarySlot" | "secondarySlot" | "tertiarySlot" | "quaternarySlot";

// Fetched separately per slot — see fetchHighDensityDynamicArticles.
export type HighDensityDynamicArticlesBySlot = Readonly<
  Record<HighDensitySlotKey, readonly DynamicArticle[]>
>;

type HighDensityVideoCardItem = Extract<
  HighDensityColumn,
  { type: "media" }
>["video"];

type LegacyArticlePool = {
  articles: readonly SlotArticle[];
  cursor: number;
};

// Box aspect drives the hotspot crop; widths are 2x the desktop grid column.
const cardThumbnailImageBox = { width: 80, height: 80 } as const;
const featuredCardImageBox = { width: 640, height: 360 } as const;
const videoCardImageBox = { width: 640, height: 1137 } as const;

const columnImageSizes = (width: number): string =>
  `(max-width: 1024px) 100vw, ${width}px`;

const ARTICLES_PER_SLOT = 4;

function slotArticles(slot: HighDensitySlot | null | undefined): SlotArticle[] {
  if (!slot) {
    return [];
  }

  const slotType = stegaClean(slot.slotType ?? "").trim();
  if (slotType === "standardCardList") {
    return slot.standardCardList ?? [];
  }

  if (slotType === "smallCardList") {
    return slot.smallCardList ?? [];
  }

  return [];
}

function mapTextCardItem(article: SlotArticle): HighDensityCardItem | null {
  const id = stegaClean(article._id ?? "").trim();
  const title = stegaClean(article.title ?? "").trim();
  const slug = stegaClean(article.slug ?? "").trim();
  if (!id || !title || !slug) {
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
    id,
    title,
    link: { href },
    authors: [...mapAuthors(article.byline)],
  };
}

type CardImageVariant = "featured" | "thumbnail";

function mapCardImage(
  article: SlotArticle,
  variant: CardImageVariant,
): ReturnType<typeof sanityImageToProps> {
  if (variant === "featured") {
    return sanityImageToProps(
      article.heroImage,
      featuredCardImageBox,
      columnImageSizes(featuredCardImageBox.width),
    );
  }

  return sanityImageToProps(article.heroImage, cardThumbnailImageBox);
}

function mapCardListItem(
  article: SlotArticle,
  imageVariant: CardImageVariant,
): HighDensityCardItem | null {
  const item = mapTextCardItem(article);
  if (!item) {
    return null;
  }

  const image = mapCardImage(article, imageVariant);
  return image ? { ...item, image } : item;
}

export function mapCardList(
  slot: HighDensitySlot | null | undefined,
): HighDensityCardItem[] {
  const seen = new Set<string>();
  return slotArticles(slot).flatMap((article) => {
    const item = mapCardListItem(article, "thumbnail");
    if (!item || seen.has(item.id)) {
      return [];
    }
    seen.add(item.id);
    return [item];
  });
}

export function mapFeaturedColumn(
  slot: HighDensitySlot | null | undefined,
): HighDensityFeaturedColumn | null {
  const articles = slotArticles(slot);
  if (articles.length === 0) {
    return null;
  }

  const [featuredArticle, ...remainingArticles] = articles;
  if (!featuredArticle) {
    return null;
  }

  const featured = mapCardListItem(featuredArticle, "featured");
  if (!featured) {
    return null;
  }

  const seen = new Set<string>([featured.id]);
  const items = remainingArticles.flatMap((article) => {
    const item = mapTextCardItem(article);
    if (!item || seen.has(item.id)) {
      return [];
    }
    seen.add(item.id);
    return [item];
  });

  return { featured, items };
}

function mapVideoSlotFallback(
  videoCard: VideoCardData | null | undefined,
): HighDensityCardItem | null {
  if (!videoCard) {
    return null;
  }

  const id = stegaClean(videoCard._id ?? "").trim();
  const title = stegaClean(videoCard.title ?? "").trim();
  const slug = stegaClean(videoCard.slug ?? "").trim();
  const image = sanityImageToProps(videoCard.heroImage, videoCardImageBox);
  if (!id || !title || !image) {
    return null;
  }

  const href = slug
    ? buildArticlePath({
        articleType: videoCard.articleType,
        slug,
        sectionSlug: videoCard.section?.slug,
        podcastSeriesSlug: videoCard.podcastSeries?.slug,
      })
    : null;

  return {
    authors: [],
    id,
    image,
    title,
    ...(href ? { link: { href } } : {}),
  };
}

function mapVideoCard(
  videoCard: VideoCardData | null | undefined,
): HighDensityVideoCardItem | null {
  return mapVideoArticleCard(videoCard, sanityImageToProps);
}

export function mapVideoSlotColumn(
  slot: HighDensitySlot,
): HighDensityColumn | null {
  const video = mapVideoCard(slot.videoCard);
  if (video) {
    return { type: "media", video };
  }

  const item = mapVideoSlotFallback(slot.videoCard);
  if (item) {
    return { type: "mediaFallback", item };
  }

  const column = mapFeaturedColumn({
    ...slot,
    slotType: "standardCardList",
  });
  if (column) {
    return { type: "featured", column };
  }

  const items = mapCardList(slot);
  return items.length > 0 ? { type: "cardList", items } : null;
}

function mapSlot(
  slot: HighDensitySlot | null | undefined,
): HighDensityColumn | null {
  if (!slot) {
    return null;
  }

  const slotType = stegaClean(slot.slotType ?? "").trim();

  if (slotType === "videoCard") {
    return mapVideoSlotColumn(slot);
  }

  if (slotType === "standardCardList") {
    const column = mapFeaturedColumn(slot);
    if (!column) {
      return null;
    }

    return { type: "featured", column };
  }

  if (slotType === "smallCardList") {
    const items = mapCardList(slot);
    if (items.length === 0) {
      return null;
    }

    return { type: "cardList", items };
  }

  return null;
}

function isUsableVideoCard(
  videoCard: VideoCardData | null | undefined,
): boolean {
  return mapVideoCard(videoCard) !== null;
}

export function isCardListSlot(slot: HighDensitySlot): boolean {
  const slotType = stegaClean(slot.slotType ?? "").trim();
  return slotType === "standardCardList" || slotType === "smallCardList";
}

function isVideoSlot(slot: HighDensitySlot): boolean {
  return stegaClean(slot.slotType ?? "").trim() === "videoCard";
}

function takeFromLegacyPool(
  pool: LegacyArticlePool,
  count: number,
  seen: Set<string>,
): SlotArticle[] {
  const result: SlotArticle[] = [];

  while (result.length < count && pool.cursor < pool.articles.length) {
    const article = pool.articles[pool.cursor];
    pool.cursor += 1;
    const id = stegaClean(article._id ?? "").trim();
    if (id && !seen.has(id)) {
      result.push(article);
    }
  }

  return result;
}

function mergeArticles(
  manualArticles: SlotArticle[],
  dynamicArticles: readonly DynamicArticle[],
  seen: Set<string>,
): SlotArticle[] {
  const merged: SlotArticle[] = [];

  for (const article of [...manualArticles, ...dynamicArticles]) {
    const id = stegaClean(article._id ?? "").trim();
    if (id && !seen.has(id)) {
      seen.add(id);
      merged.push(article);
      if (merged.length >= ARTICLES_PER_SLOT) {
        break;
      }
    }
  }

  return merged;
}

function applyArticlesToSlot(
  slot: HighDensitySlot,
  articles: SlotArticle[],
): HighDensitySlot {
  const slotType = stegaClean(slot.slotType ?? "").trim();

  if (slotType === "standardCardList") {
    return { ...slot, standardCardList: articles, smallCardList: null };
  }

  return { ...slot, smallCardList: articles, standardCardList: null };
}

function resolveCardListSlot(
  slot: HighDensitySlot,
  dynamicArticles: readonly DynamicArticle[],
  seen: Set<string>,
  legacyPool: LegacyArticlePool,
): HighDensitySlot {
  const slotManualArticles = slotArticles(slot);
  const legacyArticles = takeFromLegacyPool(
    legacyPool,
    ARTICLES_PER_SLOT - slotManualArticles.length,
    seen,
  );
  const manualArticles = [...slotManualArticles, ...legacyArticles];

  return applyArticlesToSlot(
    slot,
    mergeArticles(manualArticles, dynamicArticles, seen),
  );
}

function resolveVideoSlot(slot: HighDensitySlot): HighDensitySlot {
  if (isUsableVideoCard(slot.videoCard)) {
    return slot;
  }

  if (isUsableVideoCard(slot.dynamicVideo)) {
    return { ...slot, videoCard: slot.dynamicVideo };
  }

  return slot;
}

function resolveSlot(
  slot: HighDensitySlot | null | undefined,
  dynamicArticles: readonly DynamicArticle[],
  seen: Set<string>,
  legacyPool: LegacyArticlePool,
): HighDensitySlot | null {
  if (!slot) {
    return null;
  }

  if (isCardListSlot(slot)) {
    return resolveCardListSlot(slot, dynamicArticles, seen, legacyPool);
  }

  if (isVideoSlot(slot)) {
    return resolveVideoSlot(slot);
  }

  return slot;
}

export function mapHighDensitySlots({
  label: rawLabel,
  slots,
}: Readonly<{
  label: string | null | undefined;
  slots: HighDensitySlots;
}>): HighDensityContentPackageProps | null {
  const label = stegaClean(rawLabel ?? "").trim();

  // A slot that can't be filled (e.g. its only article was deduped into an
  // earlier column) is dropped so the remaining columns still render. Video
  // slots skip the card-list dedupe, so a column repeating an earlier one's
  // content (and therefore its render key) is dropped here.
  const seenKeys = new Set<string>();
  const columns = slots
    .map(mapSlot)
    .filter((column): column is HighDensityColumn => column !== null)
    .filter((column) => {
      const key = highDensityColumnKey(column);
      if (seenKeys.has(key)) {
        return false;
      }
      seenKeys.add(key);
      return true;
    });
  if (columns.length === 0) {
    return null;
  }

  return {
    columns,
    label,
  };
}

export function mapHighDensityContentPackage(
  contentPackage: HighDensityData,
  dynamicArticlesBySlot: HighDensityDynamicArticlesBySlot,
): HighDensityContentPackageProps | null {
  const seen = new Set<string>();
  const legacyPool: LegacyArticlePool = {
    articles: contentPackage.legacyFeaturedArticles ?? [],
    cursor: 0,
  };

  // Fill order is also the output order. Resolving in one ordered pass dedupes
  // manual, legacy, and dynamic articles across all four columns.
  const slots: HighDensitySlots = [
    resolveSlot(
      contentPackage.tertiarySlot,
      dynamicArticlesBySlot.tertiarySlot,
      seen,
      legacyPool,
    ),
    resolveSlot(
      contentPackage.primarySlot,
      dynamicArticlesBySlot.primarySlot,
      seen,
      legacyPool,
    ),
    resolveSlot(
      contentPackage.secondarySlot,
      dynamicArticlesBySlot.secondarySlot,
      seen,
      legacyPool,
    ),
    resolveSlot(
      contentPackage.quaternarySlot,
      dynamicArticlesBySlot.quaternarySlot,
      seen,
      legacyPool,
    ),
  ];

  return mapHighDensitySlots({ label: contentPackage.sectionLabel, slots });
}
