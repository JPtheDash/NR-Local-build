import Link from "next/link";

import { Badge } from "@/components/Badge/Badge";
import { Button } from "@/components/Button/Button";
import { Image } from "@/components/Image/Image";
import { MediaCard } from "@/components/MediaCard/MediaCard";
import { SemanticHeading } from "@/components/ui/semantic-heading/semantic-heading";
import type { SemanticHeadingTag } from "@/components/ui/semantic-heading/semantic-heading-utils";
import { cn } from "@/lib/cn";

import type { VideoFirstHeroEpisode } from "./video-first-content-package-types";

const heroLinkFocusClassName = cn(
  "outline-none focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--colors-border-focus-outer) focus-visible:outline-dashed",
);

type VideoFirstHeroProps = Readonly<{
  headingTag: SemanticHeadingTag;
  hero: VideoFirstHeroEpisode;
  viewAllEpisodesHref: string;
  viewAllEpisodesLabel: string;
  watchLabel: string;
}>;

export const VideoFirstHero = ({
  headingTag,
  hero,
  viewAllEpisodesHref,
  viewAllEpisodesLabel,
  watchLabel,
}: VideoFirstHeroProps) => (
  <div className="flex flex-col gap-4 lg:grid lg:grid-cols-12 lg:items-center lg:gap-(--grid-gutter)">
    <MediaCard
      articleId={hero.id}
      className="lg:col-span-9"
      durationLabel={hero.durationLabel}
      frameClassName="aspect-160/90 p-5 lg:p-8"
      frameOverlaySlot={
        hero.artwork ? (
          <span className="border-border-base-primary pointer-events-none absolute top-8 left-8 z-20 hidden size-20 border-4 lg:block">
            <Image
              alt=""
              className="size-full object-cover"
              height={72}
              sizes="72px"
              src={hero.artwork.src}
              width={72}
            />
          </span>
        ) : null
      }
      headingTag={headingTag}
      idleOverlay="play-button"
      mediaType={hero.mediaType}
      orientation={hero.orientation}
      thumbnail={hero.thumbnail}
      videoSrc={hero.videoSrc}
      videoTitle={hero.title}
    />
    <div className="flex flex-col gap-6 lg:col-span-3 lg:gap-14">
      <div className="flex flex-col gap-2 lg:gap-4">
        <div className="flex items-center gap-1.5 lg:gap-3">
          {hero.durationLabel ? (
            <Badge
              label={hero.durationLabel}
              size="md"
              variant={hero.mediaType}
            />
          ) : null}
          <p className="eyebrow-sm-regular text-text-base-tertiary whitespace-nowrap">
            {hero.eyebrow}
          </p>
        </div>
        <SemanticHeading
          as={headingTag}
          className="heading-lg-regular lg:heading-xl-regular"
        >
          <Link
            className={cn("hover:underline", heroLinkFocusClassName)}
            href={hero.href}
          >
            {hero.title}
          </Link>
        </SemanticHeading>
      </div>
      <div className="flex w-full gap-2.5 lg:gap-5">
        <Button asChild className="flex-1" size="md" variant="primary">
          <Link href={hero.href}>{watchLabel}</Link>
        </Button>
        <Button asChild className="flex-1" size="md" variant="secondary">
          <Link href={viewAllEpisodesHref}>{viewAllEpisodesLabel}</Link>
        </Button>
      </div>
    </div>
  </div>
);

VideoFirstHero.displayName = "VideoFirstHero";
