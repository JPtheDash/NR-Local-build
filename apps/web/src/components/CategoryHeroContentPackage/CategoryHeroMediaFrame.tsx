import { Badge } from "@/components/Badge/Badge";
import type {
  CategoryHeroMedia,
  CategoryHeroMediaAspect,
} from "@/components/CategoryHeroContentPackage/CategoryHeroContentPackage.types";
import { Image } from "@/components/Image/Image";
import type { MediaCardAvatar } from "@/components/MediaCard/MediaCardAvatars";
import { MediaCardAvatars } from "@/components/MediaCard/MediaCardAvatars";
import { cn } from "@/lib/cn";

const resolveAspectClassName = (aspect: CategoryHeroMediaAspect) => {
  switch (aspect) {
    case "square": {
      return "aspect-square";
    }
    case "4/5": {
      return "aspect-4/5";
    }
    case "5/7": {
      return "aspect-5/7";
    }
    case "9/16": {
      return "aspect-9/16";
    }
    case "16/9": {
      return "aspect-video";
    }
  }
};

export type CategoryHeroMediaFrameProps = Readonly<{
  media: CategoryHeroMedia;
  aspect: CategoryHeroMediaAspect;
  sizes: string;
  /** Applies the video treatment: gradient scrim, duration badge, avatars. */
  isVideo?: boolean;
  duration?: string;
  videoBadgeLabel?: string;
  contributors?: MediaCardAvatar[];
  className?: string;
}>;

export const CategoryHeroMediaFrame = ({
  media,
  aspect,
  sizes,
  isVideo = false,
  duration,
  videoBadgeLabel,
  contributors,
  className,
}: CategoryHeroMediaFrameProps) => (
  <div
    className={cn(
      "relative w-full shrink-0 overflow-hidden rounded-sm",
      resolveAspectClassName(aspect),
      className,
    )}
    data-testid="category-hero-media-frame"
  >
    <Image
      alt=""
      blurDataURL={media.blurDataURL}
      className="object-cover"
      fill
      placeholder={media.placeholder}
      sizes={media.sizes ?? sizes}
      src={media.src}
    />
    {isVideo ? (
      <>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-linear-to-b from-(--gradient-overlay-primary-stop-1) to-(--gradient-overlay-primary-stop-2)"
        />
        <div className="absolute inset-x-0 bottom-0 flex items-end gap-3 p-4">
          {duration ? (
            <Badge
              aria-label={videoBadgeLabel}
              label={duration}
              size="sm"
              variant="video"
            />
          ) : null}
          {contributors?.length ? (
            <MediaCardAvatars avatars={contributors} className="ml-auto" />
          ) : null}
        </div>
      </>
    ) : null}
  </div>
);

CategoryHeroMediaFrame.displayName = "CategoryHeroMediaFrame";
