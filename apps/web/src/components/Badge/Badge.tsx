import type { ComponentProps } from "react";

import { badgeVariants } from "@/components/Badge/badge-variants";
import type {
  BadgeSize,
  BadgeVariant,
} from "@/components/Badge/badge-variants";
import { CommentBubbleIcon } from "@/components/icons/comment-bubble";
import { GalleryIcon } from "@/components/icons/gallery";
import { HeadphonesIcon } from "@/components/icons/headphones";
import { LiveDotIcon } from "@/components/icons/live-dot";
import { PlayIcon } from "@/components/icons/play";
import { cn } from "@/lib/cn";

export type {
  BadgeVariant,
  BadgeSize,
} from "@/components/Badge/badge-variants";

const defaultBadgeSize: BadgeSize = "md";

const mediaVariants = ["video", "audio", "gallery"] as const;

type MediaBadgeVariant = (typeof mediaVariants)[number];

const isMediaVariant = (variant: BadgeVariant): variant is MediaBadgeVariant =>
  mediaVariants.includes(variant);

const iconLabelVariants = ["video", "audio", "gallery", "comments"] as const;

type IconLabelBadgeVariant = (typeof iconLabelVariants)[number];

const isIconLabelVariant = (
  variant: BadgeVariant,
): variant is IconLabelBadgeVariant => iconLabelVariants.includes(variant);

const resolveBadgeLabelClassName = (variant: BadgeVariant) => {
  if (variant === "comments") {
    return "body-xs-regular";
  }
  if (isIconLabelVariant(variant)) {
    return "label-sm-regular";
  }
  return "body-xs-medium";
};

export type BadgeProps = Readonly<
  Omit<ComponentProps<"span">, "children"> & {
    size?: BadgeSize;
    variant?: BadgeVariant;
    label: string;
  }
>;

type BadgeIconProps = Readonly<{
  variant: BadgeVariant;
  size: BadgeSize;
}>;

const BadgeIcon = ({ variant, size }: BadgeIconProps) => {
  if (variant === "video") {
    return <PlayIcon size={size} />;
  }
  if (variant === "audio") {
    return <HeadphonesIcon size={size} />;
  }
  if (variant === "gallery") {
    return <GalleryIcon size={size} />;
  }
  if (variant === "comments") {
    return (
      <CommentBubbleIcon
        className="text-text-badge-comments-icon-default group-hover:text-text-badge-comments-icon-hover"
        size={size}
      />
    );
  }
  if (variant === "live") {
    return (
      <LiveDotIcon className="text-text-badge-live-icon-default group-hover:text-text-badge-live-icon-hover" />
    );
  }
  return null;
};

export const Badge = ({
  variant = "default",
  label,
  size,
  className,
  ref,
  ...spanProps
}: BadgeProps) => {
  const effectiveSize = size ?? defaultBadgeSize;

  return (
    <span
      ref={ref}
      className={cn(
        badgeVariants({ size: effectiveSize, variant }),
        "whitespace-nowrap",
        className,
      )}
      {...spanProps}
    >
      <BadgeIcon size={effectiveSize} variant={variant} />
      <span
        className={cn("min-w-0 shrink-0", resolveBadgeLabelClassName(variant))}
      >
        {isMediaVariant(variant) ? (
          <span className="label-sm-regular">{label}</span>
        ) : (
          label
        )}
      </span>
    </span>
  );
};

Badge.displayName = "Badge";
