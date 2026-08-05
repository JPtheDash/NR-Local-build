import { StoriesPackage } from "@/components/StoriesPackage/StoriesPackage";
import type { TopicNewsletterData } from "@/components/TopicContentPackage/TopicContentPackage.types";
import { TopicStoriesListing } from "@/components/TopicHubPage/TopicStoriesListing";
import type { ContentSearchClient } from "@/lib/content-search/types";

export type TopicStoriesPackageProps = Readonly<{
  className?: string;
  /** Injectable for stories/tests; production uses the API-route adapter. */
  createSearchClient?: (endpoint: string) => ContentSearchClient;
  heading: string;
  id?: string;
  newsletter?: TopicNewsletterData;
  topicId: string;
}>;

export const TopicStoriesPackage = ({
  className,
  createSearchClient,
  heading,
  id,
  newsletter,
  topicId,
}: TopicStoriesPackageProps) => (
  <StoriesPackage
    className={className}
    data-testid="topic-stories-package-root"
    id={id}
    newsletter={newsletter}
  >
    <TopicStoriesListing
      createSearchClient={createSearchClient}
      heading={heading}
      topicId={topicId}
    />
  </StoriesPackage>
);

TopicStoriesPackage.displayName = "TopicStoriesPackage";
