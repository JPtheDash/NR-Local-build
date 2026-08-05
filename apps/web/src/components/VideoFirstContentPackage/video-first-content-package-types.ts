import type { ImageProps } from "@/components/Image/Image";
import type { VideoOrientation } from "@nr/shared/video-orientation";

export type VideoFirstImage = Readonly<
  Pick<
    ImageProps,
    "alt" | "blurDataURL" | "height" | "placeholder" | "sizes" | "src" | "width"
  >
>;

export type VideoFirstMediaType = "audio" | "video";

export type VideoFirstAvatar = Readonly<{
  alt: string;
  src: ImageProps["src"];
}>;

export type VideoFirstEpisode = Readonly<{
  avatars?: VideoFirstAvatar[];
  durationLabel?: string;
  eyebrow: string;
  href: string;
  id: string;
  mediaType: VideoFirstMediaType;
  orientation: VideoOrientation;
  thumbnail: VideoFirstImage;
  title: string;
  videoSrc: string;
}>;

export type VideoFirstHeroEpisode = Readonly<{
  artwork?: VideoFirstImage;
  id: string;
  durationLabel?: string;
  /** Shown when there is no episode number. */
  eyebrow: string;
  episodeNumber?: number;
  href: string;
  mediaType: VideoFirstMediaType;
  orientation: VideoOrientation;
  thumbnail: VideoFirstImage;
  title: string;
  videoSrc: string;
}>;

export type VideoFirstSeriesTab = Readonly<{
  artwork?: VideoFirstImage;
  episodes: VideoFirstEpisode[];
  hero: VideoFirstHeroEpisode;
  id: string;
  /** Absent for the automatic All tab, which is labelled by the UI. */
  label?: string;
  viewAllEpisodesHref: string;
}>;
