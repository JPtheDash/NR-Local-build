import { cva } from "class-variance-authority";

import { Badge } from "@/components/Badge/Badge";
import { mediaCardFocusRingClass } from "@/components/MediaCard/media-card-shared";
import { MediaCardPlayButton } from "@/components/MediaCard/MediaCardPlayButton";
import type {
  MediaCardHeadingTag,
  MediaCardIdleOverlayVariant,
  MediaCardMediaType,
  MediaCardSize,
} from "@/components/MediaCard/media-card-shared";
import type { MediaCardAvatar } from "@/components/MediaCard/MediaCardAvatars";
import { MediaCardAvatars } from "@/components/MediaCard/MediaCardAvatars";
import { cn } from "@/lib/cn";

const mediaTitleVariants = cva("", {
  variants: {
    size: {
      lg: "heading-xs-regular",
      md: "heading-xs-regular",
      sm: "heading-2xs-regular",
      xs: "heading-2xs-regular",
    },
    placement: {
      overlay:
        "text-white group-focus-within/media-card:underline group-hover/media-card:underline",
      below:
        "group-focus-within/media-card:underline group-hover/media-card:underline",
    },
  },
  defaultVariants: {
    size: "md",
    placement: "overlay",
  },
});

type MediaCardIdleOverlayProps = Readonly<{
  avatars?: readonly MediaCardAvatar[];
  cardTitle: string;
  durationBadgeLabel: string;
  durationLabel?: string;
  headingTag: MediaCardHeadingTag;
  idleOverlay: MediaCardIdleOverlayVariant;
  mediaType: MediaCardMediaType;
  onPlay: () => void;
  playLabel: string;
  showOverlayTitle: boolean;
  size: MediaCardSize;
}>;

export const MediaCardIdleOverlay = ({
  avatars,
  cardTitle,
  durationBadgeLabel,
  durationLabel,
  headingTag: HeadingTag,
  idleOverlay,
  mediaType,
  onPlay,
  playLabel,
  showOverlayTitle,
  size,
}: MediaCardIdleOverlayProps) => (
  <>
    <button
      aria-label={playLabel}
      className={cn(
        "absolute inset-0 z-10 cursor-pointer rounded-sm",
        mediaCardFocusRingClass,
      )}
      type="button"
      onClick={onPlay}
    />
    {idleOverlay === "play-button" ? (
      <MediaCardPlayButton />
    ) : (
      <div className="pointer-events-none relative z-20 flex flex-col gap-3">
        {showOverlayTitle && cardTitle ? (
          <HeadingTag
            className={mediaTitleVariants({ placement: "overlay", size })}
          >
            {cardTitle}
          </HeadingTag>
        ) : null}
        <div className="flex items-end justify-between gap-3">
          {durationLabel ? (
            <Badge
              aria-label={durationBadgeLabel}
              className="relative z-20 w-fit border-(--brand-color-neutral-4) bg-(--brand-color-primary-alpha-11-40) text-white"
              label={durationLabel}
              size="md"
              variant={mediaType}
            />
          ) : null}
          {avatars && avatars.length > 0 ? (
            <MediaCardAvatars
              avatars={avatars}
              className={durationLabel ? undefined : "ml-auto"}
            />
          ) : null}
        </div>
      </div>
    )}
  </>
);

MediaCardIdleOverlay.displayName = "MediaCardIdleOverlay";
