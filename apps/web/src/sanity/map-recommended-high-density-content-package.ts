import type { RECOMMENDED_ARTICLE_BY_ID_QUERY_RESULT } from "@nr/sanity/types";

import type {
  HighDensityCardItem,
  HighDensityColumn,
  HighDensityContentPackageProps,
} from "@/components/HighDensityContentPackage/HighDensityContentPackage";
import { appendRecommId } from "@/lib/recombee/recommended-articles";
import type { HighDensitySlots } from "@/sanity/map-high-density-content-package";
import { mapHighDensitySlots } from "@/sanity/map-high-density-content-package";

export type RecommendedHighDensityArticle =
  NonNullable<RECOMMENDED_ARTICLE_BY_ID_QUERY_RESULT>;

type MapRecommendedHighDensityContentPackageOptions = Readonly<{
  articleRecommId: string | null;
  articles: readonly RecommendedHighDensityArticle[];
  label: string;
  video: RecommendedHighDensityArticle | null;
  videoRecommId: string | null;
}>;

const withRecommId = (
  item: HighDensityCardItem,
  recommId: string | null,
): HighDensityCardItem => {
  const href = item.link?.href;
  return typeof href === "string" && recommId != null
    ? {
        ...item,
        link: { ...item.link, href: appendRecommId(href, recommId) },
      }
    : item;
};

const attributeColumn = (
  column: HighDensityColumn,
  articleRecommId: string | null,
): HighDensityColumn => {
  if (column.type === "cardList") {
    return {
      ...column,
      items: column.items.map((item) => withRecommId(item, articleRecommId)),
    };
  }

  if (column.type === "featured") {
    return {
      ...column,
      column: {
        featured: withRecommId(column.column.featured, articleRecommId),
        items: column.column.items.map((item) =>
          withRecommId(item, articleRecommId),
        ),
      },
    };
  }

  return column;
};

/**
 * Adapts hydrated article recommendations into the existing editorial mapper,
 * preserving its column composition and video fallback behavior.
 */
export function mapRecommendedHighDensityContentPackage({
  articleRecommId,
  articles,
  label,
  video,
}: MapRecommendedHighDensityContentPackageOptions): HighDensityContentPackageProps | null {
  if (!video) {
    return null;
  }

  const slots: HighDensitySlots = [
    {
      slotType: "standardCardList",
      standardCardList: articles.slice(0, 4),
      smallCardList: null,
      videoCard: null,
      dynamicVideo: null,
      visibleSectionRefs: null,
      visibleTopicRefs: null,
      taxonomyTagValues: null,
    },
    {
      slotType: "smallCardList",
      standardCardList: null,
      smallCardList: articles.slice(4, 8),
      videoCard: null,
      dynamicVideo: null,
      visibleSectionRefs: null,
      visibleTopicRefs: null,
      taxonomyTagValues: null,
    },
    {
      slotType: "videoCard",
      standardCardList: null,
      smallCardList: null,
      videoCard: video,
      dynamicVideo: null,
      visibleSectionRefs: null,
      visibleTopicRefs: null,
      taxonomyTagValues: null,
    },
    {
      slotType: "smallCardList",
      standardCardList: null,
      smallCardList: articles.slice(8, 12),
      videoCard: null,
      dynamicVideo: null,
      visibleSectionRefs: null,
      visibleTopicRefs: null,
      taxonomyTagValues: null,
    },
  ];

  const mapped = mapHighDensitySlots({ label, slots });
  if (!mapped) {
    return null;
  }

  return {
    ...mapped,
    columns: mapped.columns.map((column) =>
      attributeColumn(column, articleRecommId),
    ),
  };
}
