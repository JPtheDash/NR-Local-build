"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";
import Link from "next/link";
import { useId } from "react";
import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";
import { SectionHeader } from "@/components/SectionHeader/SectionHeader";
import type { SectionHeaderHeadingTag } from "@/components/SectionHeader/SectionHeader";
import { Separator } from "@/components/ui/separator/separator";
import type { SemanticHeadingTag } from "@/components/ui/semantic-heading/semantic-heading-utils";
import { resolveChildHeadingTag } from "@/components/ui/semantic-heading/semantic-heading-utils";
import { Spacer } from "@/components/ui/spacer/spacer";
import { cn } from "@/lib/cn";

import type {
  VideoFirstEpisode,
  VideoFirstSeriesTab,
} from "./video-first-content-package-types";
import { VideoFirstEpisodeCard } from "./VideoFirstEpisodeCard";
import { VideoFirstHero } from "./VideoFirstHero";
import { VideoFirstSeriesTabList } from "./VideoFirstSeriesTabList";

export type {
  VideoFirstAvatar,
  VideoFirstEpisode,
  VideoFirstHeroEpisode,
  VideoFirstImage,
  VideoFirstMediaType,
  VideoFirstSeriesTab,
} from "./video-first-content-package-types";

// The article row is fixed at 4 episodes per the design.
const MAX_EPISODES = 4;

export type VideoFirstContentPackageProps = Readonly<{
  className?: string;
  "data-testid"?: string;
  headingAs?: SectionHeaderHeadingTag;
  id?: string;
  label: string;
  secondaryText?: string;
  tabs: VideoFirstSeriesTab[];
  topSpacing?: boolean;
  viewAllHref?: string;
}>;

const VideoFirstTopSpacer = ({ topSpacing }: { topSpacing: boolean }) => {
  if (!topSpacing) {
    return null;
  }

  return (
    <>
      <Spacer
        className="col-span-12 lg:hidden"
        data-testid="video-first-package-top-spacer-mobile"
        size="sm"
      />
      <Spacer
        className="col-span-12 hidden lg:block"
        data-testid="video-first-package-top-spacer-desktop"
        size="xl"
      />
    </>
  );
};

const VideoFirstBottomSpacer = () => (
  <>
    <Spacer className="col-span-12 lg:hidden" size="sm" />
    <Spacer className="col-span-12 hidden lg:block" size="xl" />
  </>
);

type VideoFirstEpisodeListProps = Readonly<{
  episodes: readonly VideoFirstEpisode[];
  headingTag: SemanticHeadingTag;
}>;

const VideoFirstEpisodeList = ({
  episodes,
  headingTag,
}: VideoFirstEpisodeListProps) => {
  if (episodes.length === 0) {
    return null;
  }

  return (
    <ul
      className="m-0 flex list-none flex-col gap-4 p-0 lg:grid lg:grid-cols-4 lg:items-start lg:gap-(--grid-gutter)"
      role="list"
    >
      {episodes.slice(0, MAX_EPISODES).map((episode) => (
        <li key={episode.id}>
          <VideoFirstEpisodeCard episode={episode} headingTag={headingTag} />
        </li>
      ))}
    </ul>
  );
};

export const VideoFirstContentPackage = ({
  className,
  "data-testid": dataTestId,
  headingAs = "h2",
  id,
  label,
  secondaryText,
  tabs,
  topSpacing = true,
  viewAllHref,
}: VideoFirstContentPackageProps) => {
  const headingId = useId();
  const { t } = useT("video-first-content-package");
  const childHeadingTag = resolveChildHeadingTag(headingAs);

  if (tabs.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby={headingId}
      className={cn("grid-standard bg-bg-base-primary", className)}
      data-testid={dataTestId}
      id={id}
    >
      <VideoFirstTopSpacer topSpacing={topSpacing} />
      <TabsPrimitive.Root
        activationMode="manual"
        className="col-span-12 flex min-w-0 flex-col gap-6"
        defaultValue={tabs[0]?.id}
      >
        <div className="flex items-center justify-between gap-4">
          <SectionHeader
            headingAs={headingAs}
            headingId={headingId}
            label={label}
            secondaryText={secondaryText}
            size="lg"
          />
          {viewAllHref ? (
            <Button asChild className="shrink-0" size="md" variant="tertiary">
              <Link href={viewAllHref}>{t("viewAll")}</Link>
            </Button>
          ) : null}
        </div>
        <VideoFirstSeriesTabList
          fallbackTabLabel={t("allSeriesTab")}
          label={t("seriesListLabel")}
          tabs={tabs}
        />
        {tabs.map((tab) => (
          <TabsPrimitive.Content
            key={tab.id}
            className="flex flex-col gap-6"
            value={tab.id}
          >
            <VideoFirstHero
              headingTag={childHeadingTag}
              hero={
                tab.hero.episodeNumber == null
                  ? tab.hero
                  : {
                      ...tab.hero,
                      eyebrow: t("episodeNumber", {
                        number: tab.hero.episodeNumber,
                      }),
                    }
              }
              viewAllEpisodesHref={tab.viewAllEpisodesHref}
              viewAllEpisodesLabel={t("viewAllEpisodes")}
              watchLabel={t("viewFullEpisode")}
            />
            <Separator />
            <VideoFirstEpisodeList
              episodes={tab.episodes}
              headingTag={childHeadingTag}
            />
          </TabsPrimitive.Content>
        ))}
      </TabsPrimitive.Root>
      <VideoFirstBottomSpacer />
    </section>
  );
};

VideoFirstContentPackage.displayName = "VideoFirstContentPackage";
