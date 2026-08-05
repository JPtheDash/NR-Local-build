import { AdPlaceholder } from "@/components/AdPlaceholder/AdPlaceholder";
import { NewsletterCard } from "@/components/NewsletterCard/NewsletterCard";
import { NewsletterSubscribeCard } from "@/components/NewsletterSubscribeCard/NewsletterSubscribeCard";
import { TagStoriesListing } from "@/components/TagStoriesPackage/TagStoriesListing";
import type { TopicNewsletterData } from "@/components/TopicContentPackage/TopicContentPackage.types";
import { FREESTAR_AD_PLACEMENT_USAGE } from "@/lib/ads/freestar-ad-placement-usage";
import { cn } from "@/lib/cn";
import type { ContentSearchClient } from "@/lib/content-search/types";

export type TagStoriesPackageProps = Readonly<{
  slug: string;
  heading: string;
  className?: string;
  /** Injectable for stories/tests; production uses the API-route adapter. */
  createSearchClient?: (endpoint: string) => ContentSearchClient;
  newsletter?: TopicNewsletterData;
}>;

type RailNewsletterProps = Readonly<{
  newsletter: TopicNewsletterData;
}>;

/**
 * The desktop rail card. A newsletter without a known id cannot be subscribed
 * to, so the rail omits it rather than showing a form that would post an
 * unmatchable value.
 */
const RailNewsletter = ({ newsletter }: RailNewsletterProps) =>
  newsletter.newsletterId == null ? null : (
    <NewsletterSubscribeCard
      className="w-full"
      description={newsletter.description}
      frequencyLabel={newsletter.frequencyLabel}
      image={newsletter.image}
      newsletterId={newsletter.newsletterId}
      selected
      showSelectControl={false}
      size="lg"
      title={newsletter.title}
      variant="email"
    />
  );

export const TagStoriesPackage = ({
  slug,
  heading,
  className,
  createSearchClient,
  newsletter,
}: TagStoriesPackageProps) => (
  <section
    className={cn("grid-standard py-10 lg:py-20", className)}
    data-testid="tag-stories-package-root"
  >
    <div className="col-span-4 min-w-0 md:col-span-12 lg:col-span-9">
      <TagStoriesListing
        createSearchClient={createSearchClient}
        heading={heading}
        inlineAdvertisement={
          <AdPlaceholder
            className="lg:hidden"
            variant={FREESTAR_AD_PLACEMENT_USAGE.storiesRailMobile.variant}
          />
        }
        inlineNewsletter={
          newsletter ? (
            <NewsletterCard
              className="w-full lg:hidden"
              frequencyLabel={newsletter.frequencyLabel}
              image={newsletter.image}
              showSelectControl={false}
              size="sm"
              title={newsletter.title}
              variant="default"
            />
          ) : undefined
        }
        slug={slug}
      />
    </div>
    <aside className="col-span-4 hidden min-w-0 flex-col items-center gap-10 md:col-span-12 lg:col-span-3 lg:flex">
      {newsletter ? <RailNewsletter newsletter={newsletter} /> : null}
      <AdPlaceholder
        variant={FREESTAR_AD_PLACEMENT_USAGE.storiesRailDesktop.variant}
      />
    </aside>
  </section>
);

TagStoriesPackage.displayName = "TagStoriesPackage";
