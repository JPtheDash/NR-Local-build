import Link from "next/link";

import { Eyebrow } from "@/components/Eyebrow/Eyebrow";
import { mediaCardFocusRingClass } from "@/components/MediaCard/media-card-shared";
import type {
  MediaCardHeadingTag,
  MediaCardSize,
} from "@/components/MediaCard/media-card-shared";
import { cn } from "@/lib/cn";

const belowTitleSizeClassName = (size: MediaCardSize) =>
  size === "xs" ? "heading-xs-regular" : "heading-2xs-regular";

type MediaCardBelowTitleProps = Readonly<{
  cardTitle: string;
  headingId: string;
  headingTag: MediaCardHeadingTag;
  onPlay: () => void;
  playLabel: string;
  size: MediaCardSize;
}>;

const MediaCardBelowTitle = ({
  cardTitle,
  headingId,
  headingTag: HeadingTag,
  onPlay,
  playLabel,
  size,
}: MediaCardBelowTitleProps) => (
  <div className="group/below-title relative w-full cursor-pointer">
    <HeadingTag
      className={cn(
        belowTitleSizeClassName(size),
        "group-hover/below-title:underline group-hover/media-card:underline",
      )}
      id={headingId}
    >
      {cardTitle}
    </HeadingTag>
    <button
      aria-labelledby={headingId}
      className={cn(
        "absolute inset-0 z-10 cursor-pointer rounded-sm",
        mediaCardFocusRingClass,
      )}
      type="button"
      onClick={onPlay}
    >
      <span className="sr-only">{playLabel}</span>
    </button>
  </div>
);

type MediaCardBelowTitleLinkProps = Readonly<{
  cardTitle: string;
  headingTag: MediaCardHeadingTag;
  href: string;
  size: MediaCardSize;
}>;

const MediaCardBelowTitleLink = ({
  cardTitle,
  headingTag: HeadingTag,
  href,
  size,
}: MediaCardBelowTitleLinkProps) => (
  <HeadingTag className={cn("w-full", belowTitleSizeClassName(size))}>
    <Link
      className={cn("hover:underline", mediaCardFocusRingClass)}
      href={href}
    >
      {cardTitle}
    </Link>
  </HeadingTag>
);

type MediaCardCaptionProps = Readonly<{
  cardTitle: string;
  eyebrow?: string;
  headingId: string;
  headingTag: MediaCardHeadingTag;
  onPlay: () => void;
  playLabel: string;
  showBelowTitle: boolean;
  size: MediaCardSize;
  titleHref?: string;
}>;

export const MediaCardCaption = ({
  cardTitle,
  eyebrow,
  headingId,
  headingTag,
  onPlay,
  playLabel,
  showBelowTitle,
  size,
  titleHref,
}: MediaCardCaptionProps) => {
  if (!showBelowTitle && !eyebrow) {
    return null;
  }

  return (
    <div className="flex w-full flex-col gap-3">
      {eyebrow ? <Eyebrow className="truncate">{eyebrow}</Eyebrow> : null}
      {showBelowTitle && titleHref ? (
        <MediaCardBelowTitleLink
          cardTitle={cardTitle}
          headingTag={headingTag}
          href={titleHref}
          size={size}
        />
      ) : null}
      {showBelowTitle && !titleHref ? (
        <MediaCardBelowTitle
          cardTitle={cardTitle}
          headingId={headingId}
          headingTag={headingTag}
          playLabel={playLabel}
          size={size}
          onPlay={onPlay}
        />
      ) : null}
    </div>
  );
};

MediaCardCaption.displayName = "MediaCardCaption";
