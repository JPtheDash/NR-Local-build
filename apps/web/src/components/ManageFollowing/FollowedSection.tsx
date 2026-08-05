"use client";

import { Suspense } from "react";

import { FollowedPillList } from "@/components/ManageFollowing/FollowedPillList";
import { Skeleton } from "@/components/ui/skeleton/skeleton";
import type { FollowEntity } from "@/lib/follows/follow-entity";

type FollowedSectionProps = Readonly<{
  title: string;
  entities: FollowEntity[];
  emptyMessage: string;
}>;

const PillsSkeleton = () => (
  <div className="flex flex-wrap gap-1.5">
    {Array.from({ length: 3 }, (_, index) => (
      <Skeleton key={index} className="h-8 w-28 rounded-full" />
    ))}
  </div>
);

/** One bordered card of followed pills (topics, authors, or tags). */
export const FollowedSection = ({
  title,
  entities,
  emptyMessage,
}: FollowedSectionProps) => (
  <section className="border-border-base-primary rounded-base flex flex-1 flex-col gap-6 border p-6">
    <h3 className="label-lg-medium">{title}</h3>
    {entities.length === 0 ? (
      <p className="body-sm-regular text-text-base-secondary">{emptyMessage}</p>
    ) : (
      <Suspense fallback={<PillsSkeleton />}>
        <FollowedPillList entities={entities} emptyMessage={emptyMessage} />
      </Suspense>
    )}
  </section>
);
