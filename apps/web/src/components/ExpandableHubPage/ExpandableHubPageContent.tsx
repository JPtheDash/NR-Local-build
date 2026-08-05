import { getT } from "next-i18next/server";

import { AdPlaceholder } from "@/components/AdPlaceholder/AdPlaceholder";
import { ExpandableStoriesListing } from "@/components/ExpandableHubPage/ExpandableStoriesListing";
import type {
  ExpandableHubCardPackage,
  ExpandableHubScope,
} from "@/components/ExpandableHubPage/map-expandable-hub";
import { SeriesListingHeader } from "@/components/ListingHeader/SeriesListingHeader";
import type { SeriesListingHeaderProps } from "@/components/ListingHeader/SeriesListingHeader";
import { StandardCardPackage } from "@/components/StandardCardPackage/StandardCardPackage";
import { StoriesPackage } from "@/components/StoriesPackage/StoriesPackage";
import type { TopicNewsletterData } from "@/components/TopicContentPackage/TopicContentPackage.types";
import type { ContentSearchClient } from "@/lib/content-search/types";
import { FREESTAR_AD_PLACEMENT_USAGE } from "@/lib/ads/freestar-ad-placement-usage";

export type ExpandableHubPageContentProps = Readonly<{
  header: SeriesListingHeaderProps | null;
  cardPackage: ExpandableHubCardPackage | null;
  scope: ExpandableHubScope;
  railNewsletter?: TopicNewsletterData;
  /** Injectable for stories/tests; production uses the API-route adapter. */
  createSearchClient?: (endpoint: string) => ContentSearchClient;
}>;

/**
 * The "expandable" hub layout (NR-448 design): series header, a standard
 * card package fed by curated-then-latest stories, and a searchable stories
 * list whose rows expand to the full — paywall-gated — article in place.
 */
export async function ExpandableHubPageContent({
  header,
  cardPackage,
  scope,
  railNewsletter,
  createSearchClient,
}: ExpandableHubPageContentProps) {
  const { t } = await getT("expandable-hub", { lng: "en" });

  return (
    <>
      {header ? <SeriesListingHeader {...header} /> : null}
      {cardPackage ? (
        <>
          <StandardCardPackage
            adSlot={
              <AdPlaceholder
                variant={
                  FREESTAR_AD_PLACEMENT_USAGE.expandableHubCardPackageDesktop
                    .variant
                }
              />
            }
            featured={cardPackage.featured}
            secondaryArticles={cardPackage.secondaryArticles}
            sectionHeader={{ label: t("latestHeader") }}
          />
          <div className="w-full lg:hidden">
            <AdPlaceholder
              breaker
              variant={
                FREESTAR_AD_PLACEMENT_USAGE.expandableHubCardPackageMobile
                  .variant
              }
            />
          </div>
        </>
      ) : null}
      <StoriesPackage
        data-testid="expandable-stories-package-root"
        newsletter={railNewsletter}
      >
        <ExpandableStoriesListing
          createSearchClient={createSearchClient}
          heading={t("storiesHeader")}
          scope={scope}
        />
      </StoriesPackage>
    </>
  );
}

ExpandableHubPageContent.displayName = "ExpandableHubPageContent";
