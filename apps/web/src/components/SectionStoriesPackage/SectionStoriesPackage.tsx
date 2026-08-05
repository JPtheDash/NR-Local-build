import { SectionStoriesListing } from "@/components/SectionStoriesPackage/SectionStoriesListing";
import { StoriesPackage } from "@/components/StoriesPackage/StoriesPackage";
import type { TopicNewsletterData } from "@/components/TopicContentPackage/TopicContentPackage.types";
import type { ContentSearchClient } from "@/lib/content-search/types";

export type SectionStoriesPackageProps = Readonly<{
  className?: string;
  /** Injectable for stories/tests; production uses the API-route adapter. */
  createSearchClient?: (endpoint: string) => ContentSearchClient;
  heading: string;
  id?: string;
  newsletter?: TopicNewsletterData;
  sectionId: string;
}>;

export const SectionStoriesPackage = ({
  className,
  createSearchClient,
  heading,
  id,
  newsletter,
  sectionId,
}: SectionStoriesPackageProps) => (
  <StoriesPackage
    className={className}
    data-testid="section-stories-package-root"
    id={id}
    newsletter={newsletter}
  >
    <SectionStoriesListing
      createSearchClient={createSearchClient}
      heading={heading}
      sectionId={sectionId}
    />
  </StoriesPackage>
);

SectionStoriesPackage.displayName = "SectionStoriesPackage";
