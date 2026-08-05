"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useRefinementList } from "react-instantsearch";
import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";
import { useFollowsState } from "@/components/FollowsProvider/use-follows-state";
import { useTopicLookup } from "@/components/SearchResults/use-topic-lookup";
import { SectionHeader } from "@/components/SectionHeader/SectionHeader";
import { Separator } from "@/components/ui/separator/separator";
import { Skeleton } from "@/components/ui/skeleton/skeleton";
import { Tag } from "@/components/Tag/Tag";
import type { SearchTopicLookup } from "@/lib/content-search/fetch-topic-lookup";

const MANAGE_FOLLOWING_HREF = "/me/manage";
const MAX_RECOMMENDED_TOPICS = 10;

type TopicFacetItem = ReturnType<typeof useRefinementList>["items"][number];

const SearchRecommendedTopicsSkeleton = () => (
  <div
    className="flex w-full flex-col gap-4"
    data-testid="search-recommended-topics-skeleton"
  >
    <Skeleton className="h-6 w-48" />
    <div className="flex flex-wrap gap-2">
      {Array.from({ length: 6 }, (_, index) => (
        <Skeleton key={index} className="h-9 w-32 rounded-sm" />
      ))}
    </div>
  </div>
);

type SearchRecommendedTopicsResolvedProps = Readonly<{
  facetItems: readonly TopicFacetItem[];
}>;

/** Suspends on the follow state so already-followed topics can be excluded. */
const SearchRecommendedTopicsResolved = ({
  facetItems,
}: SearchRecommendedTopicsResolvedProps) => {
  const { t } = useT("content-listing");
  const { state } = useFollowsState();
  const followedTopicIds = new Set(state.topics);
  const candidateItems = facetItems
    .filter((item) => !followedTopicIds.has(item.value))
    .slice(0, MAX_RECOMMENDED_TOPICS);
  const { topics: topicsById, isLoading } = useTopicLookup(
    candidateItems.map((item) => item.value),
  );

  if (isLoading) {
    return <SearchRecommendedTopicsSkeleton />;
  }

  const topics = candidateItems
    .map((item) => topicsById.get(item.value))
    .filter((topic): topic is SearchTopicLookup => topic != null);

  if (topics.length === 0) {
    return null;
  }

  return (
    <>
      <section className="flex w-full flex-col gap-4">
        <div className="flex w-full items-center justify-between">
          <SectionHeader size="md" label={t("followTheseTopics")} />
          <Button
            asChild
            variant="tertiary"
            size="sm"
            className="hidden md:inline-flex"
          >
            <Link href={MANAGE_FOLLOWING_HREF}>{t("manageFollowing")}</Link>
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {topics.map((topic) => (
            <Tag
              key={topic._id}
              id={topic._id}
              label={topic.title}
              href={topic.href}
              showFavoriteToggle
              targetType="topic"
            />
          ))}
        </div>
      </section>
      <Separator />
    </>
  );
};

/**
 * Topics present in the current search results that the user doesn't already
 * follow, so they can follow one without leaving search. Reads the `topicIds`
 * facet for discovery only — it never calls `refine`, so browsing this list
 * never narrows the actual search results.
 */
export const SearchRecommendedTopics = () => {
  const { items } = useRefinementList({
    attribute: "topicIds",
    operator: "or",
    sortBy: ["count:desc"],
  });

  if (items.length === 0) {
    return null;
  }

  return (
    <Suspense fallback={<SearchRecommendedTopicsSkeleton />}>
      <SearchRecommendedTopicsResolved facetItems={items} />
    </Suspense>
  );
};

SearchRecommendedTopics.displayName = "SearchRecommendedTopics";
