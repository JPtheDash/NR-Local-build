import { getT } from "next-i18next/server";

import { AdPlaceholder } from "@/components/AdPlaceholder/AdPlaceholder";
import type { AuthorContentPackageAuthor } from "@/components/AuthorContentPackage/author-content-package-types";
import { CategoryHeroContentPackage } from "@/components/CategoryHeroContentPackage/CategoryHeroContentPackage";
import { SeriesListingHeader } from "@/components/ListingHeader/SeriesListingHeader";
import { MediaRowPackage } from "@/components/MediaRowPackage/MediaRowPackage";
import { SectionStoriesPackage } from "@/components/SectionStoriesPackage/SectionStoriesPackage";
import { SectionVoicesPackage } from "@/components/SectionVoicesPackage/SectionVoicesPackage";
import type { SECTION_HUB_QUERY_RESULT } from "@nr/sanity/types";

import { FREESTAR_AD_PLACEMENT_USAGE } from "@/lib/ads/freestar-ad-placement-usage";
import { sanityImageToProps } from "@/sanity/image";
import { authorSearchPath } from "@/sanity/map-author-content-package";
import { mapMediaRowEpisodes } from "@/sanity/map-media-row-episodes";
import { mapSectionHeader } from "@/sanity/map-section-header";
import { mapSectionHero } from "@/sanity/map-section-hero";
import { mapNewsletter } from "@/sanity/map-topic-content-package";

type SectionHub = NonNullable<SECTION_HUB_QUERY_RESULT["section"]>;

type SectionHubPageContentProps = Readonly<{
  section: SectionHub;
  /** The section's authors, page zero — already curated-first and deduped. */
  authors: AuthorContentPackageAuthor[];
  hasMoreAuthors: boolean;
}>;

export async function SectionHubPageContent({
  section,
  authors,
  hasMoreAuthors,
}: SectionHubPageContentProps) {
  const { t } = await getT("section-hub", { lng: "en" });

  const header = mapSectionHeader(section);
  const hero = mapSectionHero(section, sanityImageToProps);
  const newsletter = mapNewsletter(section.newsletter, sanityImageToProps);
  const episodes = mapMediaRowEpisodes(null, section.latestEpisodes, {
    audio: t("podcastFallbackEyebrow"),
    video: t("videoFallbackEyebrow"),
  });

  return (
    <>
      {header ? <SeriesListingHeader {...header} /> : null}
      {hero ? <CategoryHeroContentPackage {...hero} topSpacing /> : null}
      <MediaRowPackage episodes={episodes} label={t("mediaHeader")} />
      <div className="w-full">
        <AdPlaceholder
          breaker
          className="hidden lg:flex"
          variant={FREESTAR_AD_PLACEMENT_USAGE.hubTopBreakerDesktop.variant}
        />
        <AdPlaceholder
          breaker
          className="lg:hidden"
          variant={FREESTAR_AD_PLACEMENT_USAGE.hubTopBreakerMobile.variant}
        />
      </div>
      {authors.length > 0 ? (
        <SectionVoicesPackage
          initialAuthors={authors}
          initialHasMore={hasMoreAuthors}
          label={t("voicesHeader")}
          searchPath={authorSearchPath}
          sectionId={section._id}
        />
      ) : null}
      <SectionStoriesPackage
        heading={t("storiesHeader")}
        newsletter={newsletter ?? undefined}
        sectionId={section._id}
      />
    </>
  );
}

SectionHubPageContent.displayName = "SectionHubPageContent";
