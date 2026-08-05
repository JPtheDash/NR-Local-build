"use client";

import { useId } from "react";

import { Card } from "@/components/Card/Card";
import type { Featured1UpProps } from "@/components/Featured1Up/featured-1-up-types";
import { SectionHeader } from "@/components/SectionHeader/SectionHeader";
import { useT } from "next-i18next/client";

type Featured1UpRelatedStoriesProps = Readonly<{
  stories: NonNullable<Featured1UpProps["relatedStories"]>;
}>;

type Featured1UpRelatedStoryCardProps = Readonly<{
  story: Featured1UpRelatedStoriesProps["stories"][number];
}>;

const Featured1UpRelatedStoryCard = ({
  story,
}: Featured1UpRelatedStoryCardProps) => (
  <Card {...story} className="min-w-0 flex-1" size={story.size ?? "sm"} />
);

export const Featured1UpRelatedStoriesSection = ({
  stories,
}: Featured1UpRelatedStoriesProps) => {
  const { t } = useT("featured-hero-card");
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="flex w-full min-w-0 flex-col gap-4 pt-8 lg:gap-5 lg:pt-14"
    >
      <SectionHeader
        headingAs="h3"
        headingId={headingId}
        label={t("relatedStories")}
        size="md"
      />
      <div className="lg:border-border-separator-default flex w-full min-w-0 gap-4 overflow-x-auto lg:items-start lg:gap-10 lg:overflow-visible lg:border-y lg:py-8">
        {stories.map((story) => (
          <div
            key={story.title}
            className="w-70 shrink-0 lg:w-auto lg:min-w-0 lg:flex-1"
          >
            <Featured1UpRelatedStoryCard story={story} />
          </div>
        ))}
      </div>
    </section>
  );
};

Featured1UpRelatedStoriesSection.displayName =
  "Featured1UpRelatedStoriesSection";
