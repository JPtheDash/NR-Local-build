"use client";

import { use } from "react";

import { RecommendedTopicCards } from "@/components/RecommendedFollows/RecommendedTopicCards";
import { Skeleton } from "@/components/ui/skeleton/skeleton";
import type { RecommendedFollows } from "@/lib/recombee/recommended-follows";

type FeedRecommendedTopicsProps = Readonly<{
  recommendationsPromise: Promise<RecommendedFollows>;
  heading: string;
  manageFeedHref: string;
}>;

export const FeedRecommendedTopicsSkeleton = () => (
  <div className="flex flex-col gap-4">
    <Skeleton className="h-6 w-48" />
    <div className="flex flex-col gap-4 md:flex-row">
      {Array.from({ length: 3 }, (_, index) => (
        <Skeleton key={index} className="rounded-base h-28 flex-1" />
      ))}
    </div>
  </div>
);

/** Suspends on the streamed recommendations for the 3-up topics row. */
export const FeedRecommendedTopics = ({
  recommendationsPromise,
  heading,
  manageFeedHref,
}: FeedRecommendedTopicsProps) => {
  const { topics } = use(recommendationsPromise);
  return (
    <RecommendedTopicCards
      heading={heading}
      entities={topics}
      manageFeedHref={manageFeedHref}
    />
  );
};

FeedRecommendedTopics.displayName = "FeedRecommendedTopics";
