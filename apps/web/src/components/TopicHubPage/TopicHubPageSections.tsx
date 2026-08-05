import { getT } from "next-i18next/server";
import { Suspense } from "react";

import { AdPlaceholder } from "@/components/AdPlaceholder/AdPlaceholder";
import { CategoryHeroContentPackage } from "@/components/CategoryHeroContentPackage/CategoryHeroContentPackage";
import { LowDensityContentPackage } from "@/components/LowDensityContentPackage/LowDensityContentPackage";
import { TopicListingHeader } from "@/components/ListingHeader/TopicListingHeader";
import { NewsletterPromoContentPackage } from "@/components/NewsletterPromo/NewsletterPromoContentPackage";
import { TopicStoriesPackage } from "@/components/TopicHubPage/TopicStoriesPackage";
import { mapTopicHubHeader } from "@/components/TopicHubPage/map-topic-hub-header";
import { mapTopicHeroPackage } from "@/components/TopicHubPage/map-topic-hero-package";
import {
  mapTopicNewsletterPromo,
  mapTopicSideRailNewsletter,
} from "@/components/TopicHubPage/map-topic-newsletters";
import type {
  TopicHubPage,
  TopicHubStory,
} from "@/components/TopicHubPage/topic-hub-page-types";
import { FREESTAR_AD_PLACEMENT_USAGE } from "@/lib/ads/freestar-ad-placement-usage";
import { fetchTopicTrendingItems } from "@/lib/recombee/topic-trending";
import { getEnabledScenario } from "@/lib/recombee/scenario";
import type { RecombeeScenarioFlag } from "@/lib/recombee/scenario";

type TopicHubPageSectionsProps = Readonly<{
  page: TopicHubPage;
  latestStories: readonly TopicHubStory[];
  trendingFlag: RecombeeScenarioFlag;
}>;

export async function TopicHubPageSections({
  page,
  latestStories,
  trendingFlag,
}: TopicHubPageSectionsProps) {
  const { t } = await getT("topic-hub", { lng: "en" });

  const header = mapTopicHubHeader(page);
  const hero = mapTopicHeroPackage(page.featuredStories, latestStories);
  const promo = mapTopicNewsletterPromo(page.newsletterPackage);
  const sideRailNewsletter = mapTopicSideRailNewsletter(page.newsletterPackage);
  const scenario = getEnabledScenario(trendingFlag);

  return (
    <>
      {header ? <TopicListingHeader {...header} /> : null}
      {hero ? <CategoryHeroContentPackage {...hero} /> : null}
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
      {promo ? <NewsletterPromoContentPackage {...promo} /> : null}
      {scenario ? (
        <Suspense fallback={null}>
          <TopicTrendingSection
            label={t("trendingHeading")}
            scenario={scenario}
            topicId={page._id}
          />
        </Suspense>
      ) : null}
      <TopicStoriesPackage
        heading={t("storiesHeading")}
        newsletter={sideRailNewsletter}
        topicId={page._id}
      />
    </>
  );
}

type TopicTrendingSectionProps = Readonly<{
  label: string;
  scenario: NonNullable<ReturnType<typeof getEnabledScenario>>;
  topicId: string;
}>;

async function TopicTrendingSection({
  label,
  scenario,
  topicId,
}: TopicTrendingSectionProps) {
  const items = await fetchTopicTrendingItems({ scenario, topicId });
  return items == null ? null : (
    <LowDensityContentPackage items={items} label={label} />
  );
}
