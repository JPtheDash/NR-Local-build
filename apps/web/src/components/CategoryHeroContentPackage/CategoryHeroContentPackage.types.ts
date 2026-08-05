import type { ComponentProps } from "react";

import type { ImageProps } from "@/components/Image/Image";
import type { MediaCardAvatar } from "@/components/MediaCard/MediaCardAvatars";
import type { BylineAuthor } from "@/components/ui/byline/byline";
import type { TranslationKey } from "@/lib/i18n/keys";

export type CategoryHeroMediaType = "image" | "video";

export type CategoryHeroMediaAspect =
  "square" | "4/5" | "5/7" | "9/16" | "16/9";

export type CategoryHeroMedia = Readonly<
  Pick<ImageProps, "src" | "blurDataURL" | "placeholder" | "sizes">
>;

export type CategoryHeroStory = Readonly<{
  title: string;
  href: string;
  media?: CategoryHeroMedia;
  mediaType?: CategoryHeroMediaType;
  /** Rendered in the media badge, e.g. "11:30". Video stories only. */
  duration?: string;
  authors?: BylineAuthor[];
  bylineLabel: TranslationKey<"byline">;
}>;

export type CategoryHeroRailStory = Readonly<
  CategoryHeroStory & {
    eyebrow?: string;
    /** Overlaid on the lower-right of a video frame. */
    contributors?: MediaCardAvatar[];
  }
>;

/** A story whose copy the package's server component has already translated. */
export type CategoryHeroDisplayStory = Readonly<
  Omit<CategoryHeroStory, "bylineLabel"> & {
    bylineIntro: string;
    /** Spoken duration for the video badge, e.g. "Video, 11 minutes 30 seconds". */
    videoBadgeLabel?: string;
  }
>;

export type CategoryHeroDisplayRailStory = Readonly<
  CategoryHeroDisplayStory & {
    eyebrow?: string;
    contributors?: MediaCardAvatar[];
  }
>;

type CategoryHeroSectionProps = Omit<
  ComponentProps<"section">,
  "children" | "title"
>;

export type CategoryHeroContentPackageProps = Readonly<
  CategoryHeroSectionProps & {
    hero: CategoryHeroStory;
    secondary: CategoryHeroStory;
    rail: CategoryHeroRailStory;
    topSpacing?: boolean;
    bottomSpacing?: boolean;
  }
>;

export type CategoryHeroContentPackageDisplayProps = Readonly<
  CategoryHeroSectionProps & {
    hero: CategoryHeroDisplayStory;
    secondary: CategoryHeroDisplayStory;
    rail: CategoryHeroDisplayRailStory;
    topSpacing?: boolean;
    bottomSpacing?: boolean;
  }
>;
