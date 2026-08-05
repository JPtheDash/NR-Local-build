import { useId } from "react";

import { MediaRowViewAllLink } from "@/components/MediaRowPackage/MediaRowViewAllLink";
import { SectionHeader } from "@/components/SectionHeader/SectionHeader";
import type { SectionHeaderHeadingTag } from "@/components/SectionHeader/SectionHeader";
import { Separator } from "@/components/ui/separator/separator";
import { GridSpacerRow } from "@/components/ui/spacer/grid-spacer-row";
import { VideoFirstEpisodeCard } from "@/components/VideoFirstContentPackage/VideoFirstEpisodeCard";
import type { VideoFirstEpisode } from "@/components/VideoFirstContentPackage/video-first-content-package-types";
import { resolveChildHeadingTag } from "@/components/ui/semantic-heading/semantic-heading-utils";
import { cn } from "@/lib/cn";

export type MediaRowPackageProps = Readonly<{
  className?: string;
  episodes: VideoFirstEpisode[];
  headingAs?: SectionHeaderHeadingTag;
  id?: string;
  label: string;
  viewAllHref?: string;
}>;

/** A row of video/podcast episode cards with a section header and View All link. */
export const MediaRowPackage = ({
  className,
  episodes,
  headingAs = "h2",
  id,
  label,
  viewAllHref,
}: MediaRowPackageProps) => {
  const headingId = useId();
  const cardHeadingTag = resolveChildHeadingTag(headingAs);

  if (episodes.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        "themedark grid-standard bg-bg-base-secondary text-text-base-primary gap-0",
        className,
      )}
      data-testid="media-row-package-root"
      id={id}
    >
      <GridSpacerRow size="sm" />
      <div className="col-span-4 flex w-full min-w-0 flex-col gap-6 md:col-span-12">
        <div className="flex items-center justify-between gap-4">
          <SectionHeader
            headingAs={headingAs}
            headingId={headingId}
            label={label}
            size="lg"
          />
          {viewAllHref ? <MediaRowViewAllLink href={viewAllHref} /> : null}
        </div>
        <Separator className="w-full" />
        <ul
          className="m-0 flex list-none flex-col gap-4 p-0 lg:grid lg:grid-cols-4 lg:items-start lg:gap-(--grid-gutter)"
          role="list"
        >
          {episodes.map((episode) => (
            <li className="min-w-0" key={episode.id}>
              <VideoFirstEpisodeCard
                episode={episode}
                headingTag={cardHeadingTag}
              />
            </li>
          ))}
        </ul>
      </div>
      <GridSpacerRow size="sm" />
    </section>
  );
};

MediaRowPackage.displayName = "MediaRowPackage";
