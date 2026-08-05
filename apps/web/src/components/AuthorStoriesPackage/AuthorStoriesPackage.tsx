import { AuthorStoriesListing } from "@/components/AuthorStoriesPackage/AuthorStoriesListing";
import { StoriesPackage } from "@/components/StoriesPackage/StoriesPackage";
import type { TopicNewsletterData } from "@/components/TopicContentPackage/TopicContentPackage.types";
import type { ContentSearchClient } from "@/lib/content-search/types";

export type AuthorStoriesPackageProps = Readonly<{
  authorId: string;
  className?: string;
  /** Injectable for stories/tests; production uses the API-route adapter. */
  createSearchClient?: (endpoint: string) => ContentSearchClient;
  heading: string;
  id?: string;
  newsletter?: TopicNewsletterData;
}>;

export const AuthorStoriesPackage = ({
  authorId,
  className,
  createSearchClient,
  heading,
  id,
  newsletter,
}: AuthorStoriesPackageProps) => (
  <StoriesPackage
    className={className}
    data-testid="author-stories-package-root"
    id={id}
    newsletter={newsletter}
  >
    <AuthorStoriesListing
      authorId={authorId}
      createSearchClient={createSearchClient}
      heading={heading}
    />
  </StoriesPackage>
);

AuthorStoriesPackage.displayName = "AuthorStoriesPackage";
