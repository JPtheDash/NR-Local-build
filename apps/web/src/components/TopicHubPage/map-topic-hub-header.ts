import { stegaClean } from "next-sanity";

import { buildTopicPath } from "@nr/sanity/lib/urls/build-topic-path";

import type { TopicListingHeaderProps } from "@/components/ListingHeader/TopicListingHeader";
import type {
  ListingHeaderImage,
  ListingHeaderTopic,
} from "@/components/ListingHeader/listing-header-types";
import type {
  TopicHubEntry,
  TopicHubPage,
} from "@/components/TopicHubPage/topic-hub-page-types";
import { sanityImageSourceToProps } from "@/sanity/image";

// Wordmarks keep their own proportions, so the logo is bounded by height and
// the width follows from the asset's real dimensions.
const LOGO_HEIGHT = 40;
const FALLBACK_LOGO_WIDTH = 200;

export const mapTopicHubLogo = (
  logo: TopicHubEntry["logo"],
): ListingHeaderImage | undefined => {
  const alt = stegaClean(logo?.alt ?? "").trim();
  if (!alt || !logo?.asset) {
    return undefined;
  }

  const { width, height } = logo.dimensions ?? {};
  const scaledWidth =
    width && height ? Math.round((width / height) * LOGO_HEIGHT) : undefined;

  const props = sanityImageSourceToProps(
    logo,
    { width: scaledWidth ?? FALLBACK_LOGO_WIDTH, height: LOGO_HEIGHT },
    alt,
  );

  return props
    ? {
        alt: props.alt,
        src: props.src,
        width: props.width,
        height: props.height,
        sizes: props.sizes,
      }
    : undefined;
};

const mapEntry = (entry: TopicHubEntry): ListingHeaderTopic | null => {
  const title = stegaClean(entry.title ?? "").trim();
  const href = buildTopicPath(stegaClean(entry.slug ?? ""));
  if (!title || !href) {
    return null;
  }

  const description = stegaClean(entry.description ?? "").trim();
  const logo = mapTopicHubLogo(entry.logo);

  return {
    id: entry._id,
    title,
    href,
    ...(description ? { description } : {}),
    ...(logo ? { logo } : {}),
  };
};

/**
 * The subject may be an L1 or one of its L2s. The navigation always hangs off
 * the L1, and `selectedId` names whichever entry the page is actually showing,
 * so the heading, follow target and marked nav entry cannot describe different
 * topics.
 */
export function mapTopicHubHeader(
  page: TopicHubPage,
): TopicListingHeaderProps | null {
  const l1Source = page.parent ?? page;
  const topic = mapEntry(l1Source);
  if (!topic) {
    return null;
  }

  const subTopics = (l1Source.l2Topics ?? []).flatMap(
    (entry) => mapEntry(entry) ?? [],
  );

  // An L2 that is hidden from its parent's list would otherwise select nothing
  // and silently fall back to the L1.
  const selectedId = subTopics.some((subTopic) => subTopic.id === page._id)
    ? page._id
    : topic.id;

  return { topic, subTopics, selectedId };
}
