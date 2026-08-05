"use client";

import { use } from "react";

import { RecommendedEntityList } from "@/components/RecommendedFollows/RecommendedEntityList";
import { Skeleton } from "@/components/ui/skeleton/skeleton";
import type { RecommendedFollows } from "@/lib/recombee/recommended-follows";

type FeedRecommendedRailsProps = Readonly<{
  recommendationsPromise: Promise<RecommendedFollows>;
  authorsHeading: string;
  tagsHeading: string;
}>;

export const FeedRecommendedRailsSkeleton = () => (
  <div className="flex flex-col gap-4">
    <Skeleton className="h-6 w-32" />
    {Array.from({ length: 3 }, (_, index) => (
      <Skeleton key={index} className="h-10 w-full" />
    ))}
  </div>
);

/** Suspends on the streamed recommendations for the authors/tags rails. */
export const FeedRecommendedRails = ({
  recommendationsPromise,
  authorsHeading,
  tagsHeading,
}: FeedRecommendedRailsProps) => {
  const { authors, tags } = use(recommendationsPromise);
  return (
    <>
      <RecommendedEntityList heading={authorsHeading} entities={authors} />
      <RecommendedEntityList heading={tagsHeading} entities={tags} />
    </>
  );
};

FeedRecommendedRails.displayName = "FeedRecommendedRails";
