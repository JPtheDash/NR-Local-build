import { stegaClean } from "next-sanity";

import type { SeriesListingHeaderProps } from "@/components/ListingHeader/SeriesListingHeader";
import type { ListingHeaderImage } from "@/components/ListingHeader/listing-header-types";
import type { SECTION_HUB_QUERY_RESULT } from "@nr/sanity/types";

import { resolveNewsletterId } from "@/sanity/resolve-newsletter-id";

type SectionHub = NonNullable<SECTION_HUB_QUERY_RESULT["section"]>;

/**
 * A wordmark is drawn at its own proportions, so both dimensions have to come
 * from the asset — a fixed box would stretch it.
 */
export function mapSectionLogo(
  logo: SectionHub["logo"],
): ListingHeaderImage | undefined {
  const src = stegaClean(logo?.url ?? "").trim();
  const alt = stegaClean(logo?.alt ?? "").trim();
  const { width, height } = logo?.dimensions ?? {};

  if (!src || !alt || !width || !height) {
    return undefined;
  }

  return { alt, src, width, height };
}

export function mapSectionHeader(
  section: SectionHub,
): SeriesListingHeaderProps | null {
  const title = stegaClean(section.title ?? "").trim();
  if (!title) {
    return null;
  }

  const logo = mapSectionLogo(section.logo);
  const description = stegaClean(section.description ?? "").trim();
  const newsletterId = resolveNewsletterId(section.newsletter?.slug);

  return {
    targetType: "section",
    targetId: section._id,
    title,
    ...(logo ? { logo } : {}),
    ...(description ? { description } : {}),
    ...(newsletterId ? { newsletterId } : {}),
  };
}
