import Link from "next/link";

import { Badge } from "@/components/Badge/Badge";
import { Eyebrow } from "@/components/Eyebrow/Eyebrow";
import { Image } from "@/components/Image/Image";
import { MediaCard } from "@/components/MediaCard/MediaCard";
import { MediaCardAvatars } from "@/components/MediaCard/MediaCardAvatars";
import { SemanticHeading } from "@/components/ui/semantic-heading/semantic-heading";
import type { SemanticHeadingTag } from "@/components/ui/semantic-heading/semantic-heading-utils";
import { cn } from "@/lib/cn";

import type { VideoFirstEpisode } from "./video-first-content-package-types";

const cardLinkFocusClassName = cn(
  "outline-none focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--colors-border-focus-outer) focus-visible:outline-dashed",
);

type VideoFirstEpisodeCardProps = Readonly<{
  episode: VideoFirstEpisode;
  headingTag: SemanticHeadingTag;
}>;

/* Compact navigating row; the thumbnail is too small for inline playback. */
const VideoFirstEpisodeRow = ({
  episode,
  headingTag,
}: VideoFirstEpisodeCardProps) => (
  <article className="flex gap-4 lg:hidden">
    <Link
      aria-hidden="true"
      className={cn(
        "relative block size-20 shrink-0 overflow-hidden rounded-sm",
        cardLinkFocusClassName,
      )}
      href={episode.href}
      tabIndex={-1}
    >
      <Image
        alt=""
        className="object-cover"
        fill
        sizes="80px"
        src={episode.thumbnail.src}
      />
    </Link>
    <div className="flex min-w-0 flex-1 flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          {episode.durationLabel ? (
            <Badge
              label={episode.durationLabel}
              size="md"
              variant={episode.mediaType}
            />
          ) : null}
          <Eyebrow className="truncate">{episode.eyebrow}</Eyebrow>
        </div>
        {episode.avatars && episode.avatars.length > 0 ? (
          <MediaCardAvatars avatars={episode.avatars} />
        ) : null}
      </div>
      <SemanticHeading as={headingTag} className="heading-xs-regular">
        <Link
          className={cn("hover:underline", cardLinkFocusClassName)}
          href={episode.href}
        >
          {episode.title}
        </Link>
      </SemanticHeading>
    </div>
  </article>
);

export const VideoFirstEpisodeCard = ({
  episode,
  headingTag,
}: VideoFirstEpisodeCardProps) => (
  <>
    <VideoFirstEpisodeRow episode={episode} headingTag={headingTag} />
    <MediaCard
      articleId={episode.id}
      avatars={episode.avatars}
      belowVideoTitle={episode.title}
      className="hidden w-full lg:flex"
      durationLabel={episode.durationLabel}
      eyebrow={episode.eyebrow}
      headingTag={headingTag}
      mediaType={episode.mediaType}
      orientation={episode.orientation}
      size="xs"
      thumbnail={episode.thumbnail}
      titleHref={episode.href}
      titlePlacement="below"
      videoSrc={episode.videoSrc}
    />
  </>
);

VideoFirstEpisodeCard.displayName = "VideoFirstEpisodeCard";
