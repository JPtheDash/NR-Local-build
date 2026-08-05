import { cn } from "@/lib/cn";

export type MediaCardSize = "lg" | "md" | "sm" | "xs";
export type MediaCardHeadingTag = "h2" | "h3" | "h4" | "h5" | "h6";
export type MediaCardMediaType = "audio" | "video";
export type MediaCardIdleOverlayVariant = "duration-badge" | "play-button";

export const mediaCardFocusRingClass = cn(
  "outline-none focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--colors-border-focus-outer) focus-visible:outline-dashed",
);
