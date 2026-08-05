"use client";

import Link from "next/link";
import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";
import { ChevronRightIcon } from "@/components/icons/chevron-right";
import { RecommendedCard } from "@/components/RecommendedFollows/RecommendedCard";
import { SectionHeader } from "@/components/SectionHeader/SectionHeader";
import type { FollowEntity } from "@/lib/follows/follow-entity";

export type RecommendedTopicCardsProps = Readonly<{
  heading: string;
  entities: FollowEntity[];
  manageFeedHref?: string;
}>;

/**
 * The 3-up recommended cards row above the feed list — stacked full-width on
 * small screens, where the Manage Feed shortcut is hidden per the design.
 */
export const RecommendedTopicCards = ({
  heading,
  entities,
  manageFeedHref,
}: RecommendedTopicCardsProps) => {
  const { t } = useT("me");

  if (entities.length === 0) {
    return null;
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <SectionHeader size="md" label={heading} />
        {manageFeedHref ? (
          <Button
            asChild
            variant="secondary"
            size="sm"
            rightIcon={<ChevronRightIcon />}
            className="hidden md:inline-flex"
          >
            <Link href={manageFeedHref}>{t("manageFeed")}</Link>
          </Button>
        ) : null}
      </div>
      <div className="flex flex-col gap-4 md:flex-row">
        {entities.map((entity) => (
          <RecommendedCard key={entity.targetId} entity={entity} />
        ))}
      </div>
    </section>
  );
};

RecommendedTopicCards.displayName = "RecommendedTopicCards";
