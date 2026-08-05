import { stegaClean } from "next-sanity";

import type { SeriesListingHeaderProps } from "@/components/ListingHeader/SeriesListingHeader";
import {
  mapFeaturedArticle,
  mapSecondaryArticle,
} from "@/components/StandardCardPackage/map-standard-card-package";
import type { StandardCardPackageProps } from "@/components/StandardCardPackage/StandardCardPackage";
import { mapTopicHubLogo } from "@/components/TopicHubPage/map-topic-hub-header";
import type { TopicHubPage } from "@/components/TopicHubPage/topic-hub-page-types";
import { resolveNewsletterId } from "@/sanity/resolve-newsletter-id";

type CardPackageArticle = NonNullable<Parameters<typeof mapFeaturedArticle>[0]>;

export type ExpandableHubCardPackage = Pick<
  StandardCardPackageProps,
  "featured" | "secondaryArticles"
>;

export type ExpandableHubScope = Readonly<{
  type: "section" | "topic";
  id: string;
}>;

/** The design leads with one featured story and three secondary cards. */
const SECONDARY_CARD_COUNT = 3;

export const isExpandableSectionLayout = (
  layout: string | null | undefined,
): boolean => stegaClean(layout ?? "") === "expandable";

export const isSectionPresentedTopic = (
  presentation: string | null | undefined,
): boolean => stegaClean(presentation ?? "") === "sectionExpandable";

/**
 * Fills the top package from the curated picks first, backfilled with the
 * hub's latest stories; unmappable articles fall through to the next one.
 */
export function mapExpandableHubCardPackage(
  curated: readonly CardPackageArticle[] | null | undefined,
  latest: readonly CardPackageArticle[] | null | undefined,
): ExpandableHubCardPackage | null {
  const seen = new Set<string>();
  const pool = [...(curated ?? []), ...(latest ?? [])].filter((article) => {
    if (seen.has(article._id)) {
      return false;
    }
    seen.add(article._id);
    return true;
  });

  for (const [index, article] of pool.entries()) {
    const featured = mapFeaturedArticle(article);
    if (featured) {
      const secondaryArticles = pool
        .slice(index + 1)
        .map(mapSecondaryArticle)
        .filter((secondary) => secondary !== null)
        .slice(0, SECONDARY_CARD_COUNT);
      return { featured, secondaryArticles };
    }
  }

  return null;
}

/**
 * A topic presented as a section: the same series header a section hub
 * renders, sourced from the topic's own fields. L2 topics simply have no
 * logo or newsletter, so those affordances drop away.
 */
export function mapTopicSeriesHeader(
  topic: TopicHubPage,
): SeriesListingHeaderProps | null {
  const title = stegaClean(topic.title ?? "").trim();
  if (!title) {
    return null;
  }

  const logo = mapTopicHubLogo(topic.logo);
  const description = stegaClean(topic.description ?? "").trim();
  const newsletterId = resolveNewsletterId(topic.newsletter?.slug);

  return {
    targetType: "topic",
    targetId: topic._id,
    title,
    ...(logo ? { logo } : {}),
    ...(description ? { description } : {}),
    ...(newsletterId ? { newsletterId } : {}),
  };
}
