import type { ARTICLE_CONTENT_PACKAGES_QUERY_RESULT } from "@nr/sanity/types";

import type { ArticleTemplateArticle } from "@/components/ArticlePage/article-template-data";
import type { HighDensityContentPackageProps } from "@/components/HighDensityContentPackage/HighDensityContentPackage";
import type { StandardCardPackageProps } from "@/components/StandardCardPackage/StandardCardPackage";
import {
  mapFeaturedArticle,
  mapSecondaryArticle,
} from "@/components/StandardCardPackage/map-standard-card-package";
import type { StickyAdContentPackageProps } from "@/components/StickyAdContentPackage/StickyAdContentPackage";
import { buildTopicList } from "@/components/TopicListContentPackage/map-topic-list-content-package";
import type { TopicListContentPackageProps } from "@/components/TopicListContentPackage/topic-list-content-package-types";
import type { HighDensitySlot } from "@/sanity/map-high-density-content-package";
import {
  mapCardList,
  mapFeaturedColumn,
  mapVideoSlotColumn,
} from "@/sanity/map-high-density-content-package";
import { mapStickyAdArticle } from "@/sanity/map-sticky-ad-content-package";

type CandidateArticle =
  ARTICLE_CONTENT_PACKAGES_QUERY_RESULT["relatedByTopic"][number];
type TopicGroup = ARTICLE_CONTENT_PACKAGES_QUERY_RESULT["topicGroups"][number];
type LatestVideo = ARTICLE_CONTENT_PACKAGES_QUERY_RESULT["latestVideo"];

// Enough for 4 High Density columns (4 articles each).
const HIGH_DENSITY_ARTICLE_COUNT = 16;
const STANDARD_CARD_ARTICLE_COUNT = 5; // 1 featured + 4 secondary
const STICKY_AD_ARTICLE_COUNT = 5; // 1 stacked + 4 compact (per Figma)

export type ArticleContentPackagesData = Readonly<{
  highDensity: HighDensityContentPackageProps | null;
  standardCard: StandardCardPackageProps | null;
  stickyAd: StickyAdContentPackageProps | null;
  topicList: TopicListContentPackageProps | null;
}>;

export type ArticleContentPackageHeadings = Readonly<{
  // Omit when the page already shows an equivalent recommendation block in
  // this slot (e.g. Slow articles' existing "You may also like") so the two
  // don't stack (NR-464 follow-up).
  highDensityLabel?: string;
  standardCardLabel: string;
  stickyAdLabel: string;
}>;

export type ArticleForContentPackages = Pick<
  ArticleTemplateArticle,
  "_id" | "topics" | "tags" | "section"
>;

// These are applied to the large majority of articles as catch-all
// taxonomy, not a meaningful topical match. Including them in $topicIds
// turns relatedByTopic's count(topics[_ref in $topicIds]) filter into a
// near-full-collection scan that times out (NR-464 follow-up).
const GENERIC_TOPIC_SLUGS = new Set(["articles", "national-review"]);

export function getTopicIds(article: ArticleForContentPackages): string[] {
  const topics = article.topics ?? [];
  const specificTopics = topics.filter(
    (topic) => !topic?.slug || !GENERIC_TOPIC_SLUGS.has(topic.slug),
  );
  // An article with only generic topics still needs something to match on.
  const candidates = specificTopics.length > 0 ? specificTopics : topics;

  return candidates.flatMap((topic) => (topic?._id ? [topic._id] : []));
}

// "Topics -> Tags -> Section, in that order" (NR-464): concatenating in this
// order and deduping by first occurrence makes topic matches win over tag
// matches, and tag matches win over section matches.
function buildDedupedPool(
  data: ARTICLE_CONTENT_PACKAGES_QUERY_RESULT,
): CandidateArticle[] {
  const seen = new Set<string>();
  const ordered = [
    ...data.relatedByTopic,
    ...data.relatedByTag,
    ...data.relatedBySection,
  ];

  return ordered.filter((article) => {
    if (seen.has(article._id)) {
      return false;
    }
    seen.add(article._id);
    return true;
  });
}

const emptyHighDensitySlot: Omit<HighDensitySlot, "slotType"> = {
  standardCardList: null,
  smallCardList: null,
  videoCard: null,
  dynamicVideo: null,
  visibleSectionRefs: null,
  visibleTopicRefs: null,
  taxonomyTagValues: null,
};

const cardListColumn = (items: ReturnType<typeof mapCardList>) =>
  items.length > 0 ? ({ type: "cardList", items } as const) : null;

// Column order matches the Figma spec: text cardList, media (falls back to a
// cardList when no video is available), featured, text cardList.
function mapHighDensity(
  articles: CandidateArticle[],
  video: LatestVideo,
  label: string,
): HighDensityContentPackageProps | null {
  const column1 = cardListColumn(
    mapCardList({
      ...emptyHighDensitySlot,
      slotType: "smallCardList",
      smallCardList: articles.slice(0, 4),
    }),
  );

  const column2 = mapVideoSlotColumn({
    ...emptyHighDensitySlot,
    slotType: "smallCardList",
    smallCardList: articles.slice(4, 8),
    videoCard: video,
  });

  const featuredColumn = mapFeaturedColumn({
    ...emptyHighDensitySlot,
    slotType: "standardCardList",
    standardCardList: articles.slice(8, 12),
  });

  const column4 = cardListColumn(
    mapCardList({
      ...emptyHighDensitySlot,
      slotType: "smallCardList",
      smallCardList: articles.slice(12, 16),
    }),
  );

  if (!column1 || !column2 || !featuredColumn || !column4) {
    return null;
  }

  return {
    label,
    columns: [
      column1,
      column2,
      { type: "featured", column: featuredColumn },
      column4,
    ],
  };
}

function mapStandardCard(
  articles: CandidateArticle[],
  label: string,
): StandardCardPackageProps | null {
  const [featuredSource, ...secondarySources] = articles;
  const featured = mapFeaturedArticle(featuredSource);
  if (!featured) {
    return null;
  }

  const secondaryArticles = secondarySources
    .map(mapSecondaryArticle)
    .filter((article) => article !== null);

  return { featured, secondaryArticles, sectionHeader: { label } };
}

function mapStickyAd(
  articles: CandidateArticle[],
  label: string,
): StickyAdContentPackageProps | null {
  const items = articles
    .map(mapStickyAdArticle)
    .filter((item) => item !== null);
  if (items.length === 0) {
    return null;
  }

  return { items, label };
}

function mapTopicListPackage(
  topicGroups: TopicGroup[],
  reservedIds: ReadonlySet<string>,
): TopicListContentPackageProps | null {
  const freshGroups = topicGroups.map((group) => ({
    ...group,
    articles: group.articles.filter((article) => !reservedIds.has(article._id)),
  }));

  const topics = buildTopicList(freshGroups);
  return topics ? { topics } : null;
}

export function resolveArticleContentPackages(
  data: ARTICLE_CONTENT_PACKAGES_QUERY_RESULT,
  headings: ArticleContentPackageHeadings,
): ArticleContentPackagesData {
  const pool = buildDedupedPool(data);
  const { highDensityLabel } = headings;

  const highDensityCount =
    highDensityLabel == null ? 0 : HIGH_DENSITY_ARTICLE_COUNT;
  const standardCardStart = highDensityCount;
  const stickyAdStart = standardCardStart + STANDARD_CARD_ARTICLE_COUNT;
  const reservedCount = stickyAdStart + STICKY_AD_ARTICLE_COUNT;

  const highDensity =
    highDensityLabel == null
      ? null
      : (mapHighDensity(
          pool.slice(0, highDensityCount),
          data.latestVideo,
          highDensityLabel,
        ) ?? null);
  const standardCard =
    mapStandardCard(
      pool.slice(
        standardCardStart,
        standardCardStart + STANDARD_CARD_ARTICLE_COUNT,
      ),
      headings.standardCardLabel,
    ) ?? null;
  const stickyAd =
    mapStickyAd(
      pool.slice(stickyAdStart, stickyAdStart + STICKY_AD_ARTICLE_COUNT),
      headings.stickyAdLabel,
    ) ?? null;

  // Every id in the reserved range is spent, whether or not its mapper ended
  // up using it (e.g. an article missing an image) — simpler than reclaiming
  // unused slots, and still satisfies "article should not duplicate".
  const reservedIds = new Set(
    pool.slice(0, reservedCount).map((article) => article._id),
  );
  const topicList = mapTopicListPackage(data.topicGroups, reservedIds) ?? null;

  return { highDensity, standardCard, stickyAd, topicList };
}
