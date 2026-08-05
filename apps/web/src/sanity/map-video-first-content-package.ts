import { stegaClean } from "next-sanity";

import type { VideoFirstContentPackageProps } from "@/components/VideoFirstContentPackage/VideoFirstContentPackage";
import type {
  VideoFirstAvatar,
  VideoFirstEpisode,
  VideoFirstHeroEpisode,
  VideoFirstSeriesTab,
} from "@/components/VideoFirstContentPackage/video-first-content-package-types";
import type { sanityImageToProps } from "@/sanity/image";
import { sanityImageSourceToProps } from "@/sanity/image";
import { DEFAULT_VIDEO_ORIENTATION } from "@nr/shared/video-orientation";
import type { VideoOrientation } from "@nr/shared/video-orientation";
import type { ACTIVE_HOME_PAGE_QUERY_RESULT } from "@nr/sanity/types";
import { buildArticlePath } from "@nr/sanity/lib/urls/build-article-path";

type ContentPackage = NonNullable<
  NonNullable<ACTIVE_HOME_PAGE_QUERY_RESULT>["contentPackages"]
>[number];

type VideoFirstPackageData = Extract<
  ContentPackage,
  { _type: "videoFirstContentPackage" }
>;

type SeriesTabData = NonNullable<VideoFirstPackageData["seriesTabs"]>[number];
type EpisodeData = NonNullable<VideoFirstPackageData["allEpisodes"]>[number];
type EpisodeSeriesData =
  | NonNullable<EpisodeData["podcastSeries"]>
  | NonNullable<EpisodeData["videoSeries"]>;
type PersonData = NonNullable<EpisodeData["guests"]>[number];

const MAX_AVATARS = 3;

const artworkImageBox = { width: 80, height: 80 } as const;
const avatarImageBox = { width: 80, height: 80 } as const;
const heroThumbnailImageBox = { width: 1280, height: 720 } as const;
const episodeThumbnailImageBox = { width: 494, height: 370 } as const;

type BuildImage = typeof sanityImageToProps;

// Series landing pages: /podcasts/<slug> and /videos/<slug>.
const seriesHref = (seriesType: string, slug: string) =>
  seriesType === "podcastSeries" ? `/podcasts/${slug}` : `/videos/${slug}`;

function episodeSeries(episode: EpisodeData): EpisodeSeriesData | null {
  return episode.podcastSeries ?? episode.videoSeries;
}

function resolveVideoSrc(episode: EpisodeData): string {
  if (stegaClean(episode.articleType ?? "").trim() === "podcast") {
    return (
      stegaClean(episode.videoUrl ?? "").trim() ||
      stegaClean(episode.audioFileUrl ?? "").trim()
    );
  }
  return stegaClean(episode.featuredVideo ?? "").trim();
}

// The orientation picks the Connatix player (and its ad configuration), so it
// must survive the trip from `featuredVideo` to the MediaCard mount.
function resolveVideoOrientation(episode: EpisodeData): VideoOrientation {
  return stegaClean(episode.featuredVideoOrientation ?? "").trim() ===
    "vertical"
    ? "vertical"
    : DEFAULT_VIDEO_ORIENTATION;
}

function resolvePersonName(person: PersonData): string {
  const byline = stegaClean(person.displayNameByline ?? "").trim();
  if (byline) {
    return byline;
  }
  return [person.firstName, person.lastName]
    .map((part) => stegaClean(part ?? "").trim())
    .filter(Boolean)
    .join(" ");
}

function mapAvatars(episode: EpisodeData): VideoFirstAvatar[] | undefined {
  const people = [
    ...(episode.presenter ? [episode.presenter] : []),
    ...(episode.guests ?? []),
  ];
  const seen = new Set<string>();

  const mapped = people.flatMap((person) => {
    if (seen.has(person._id)) {
      return [];
    }
    seen.add(person._id);

    const name = resolvePersonName(person);
    const image = sanityImageSourceToProps(
      person.headshot,
      avatarImageBox,
      name,
    );
    return image ? [{ alt: name, src: image.src }] : [];
  });

  return mapped.length > 0 ? mapped.slice(0, MAX_AVATARS) : undefined;
}

function resolveEpisodeHref(episode: EpisodeData, slug: string): string | null {
  return buildArticlePath({
    articleType: episode.articleType,
    slug,
    podcastSeriesSlug: episodeSeries(episode)?.slug,
  });
}

function mapEpisodeBase(
  episode: EpisodeData,
  buildImage: BuildImage,
  imageBox: Readonly<{ width: number; height: number }>,
): Omit<VideoFirstHeroEpisode, "artwork" | "episodeNumber" | "id"> | null {
  const title = stegaClean(episode.title ?? "").trim();
  const slug = stegaClean(episode.slug ?? "").trim();
  const eyebrow = stegaClean(episodeSeries(episode)?.title ?? "").trim();
  const videoSrc = resolveVideoSrc(episode);
  if (!title || !slug || !eyebrow || !videoSrc) {
    return null;
  }

  const href = resolveEpisodeHref(episode, slug);
  if (!href) {
    return null;
  }

  const thumbnail = buildImage(episode.heroImage, imageBox);
  if (!thumbnail) {
    return null;
  }

  const durationLabel = stegaClean(episode.duration ?? "").trim();
  const mediaType =
    stegaClean(episode.articleType ?? "").trim() === "podcast"
      ? "audio"
      : "video";

  return {
    // The duration badge is simply omitted when the article has no duration.
    ...(durationLabel ? { durationLabel } : {}),
    eyebrow,
    href,
    mediaType,
    orientation: resolveVideoOrientation(episode),
    thumbnail,
    title,
    videoSrc,
  };
}

export function mapEpisode(
  episode: EpisodeData,
  buildImage: BuildImage,
): VideoFirstEpisode | null {
  const base = mapEpisodeBase(episode, buildImage, episodeThumbnailImageBox);
  if (!base) {
    return null;
  }

  const avatars = mapAvatars(episode);

  return {
    ...base,
    id: episode._id,
    ...(avatars ? { avatars } : {}),
  };
}

function mapHeroEpisode(
  episode: EpisodeData,
  buildImage: BuildImage,
): VideoFirstHeroEpisode | null {
  const base = mapEpisodeBase(episode, buildImage, heroThumbnailImageBox);
  if (!base) {
    return null;
  }

  const artwork = buildImage(episodeSeries(episode)?.coverArt, artworkImageBox);

  return {
    ...base,
    id: episode._id,
    ...(artwork ? { artwork } : {}),
    ...(episode.episodeNumber == null
      ? {}
      : { episodeNumber: episode.episodeNumber }),
  };
}

function splitEpisodes(
  episodes: readonly EpisodeData[],
  buildImage: BuildImage,
): Readonly<{ hero: VideoFirstHeroEpisode; rest: VideoFirstEpisode[] }> | null {
  const [first, ...others] = episodes;
  if (!first) {
    return null;
  }

  const hero = mapHeroEpisode(first, buildImage);
  if (!hero) {
    return null;
  }

  const rest = others.flatMap((episode) => {
    const mapped = mapEpisode(episode, buildImage);
    return mapped ? [mapped] : [];
  });

  return { hero, rest };
}

function mapAllTab(
  contentPackage: VideoFirstPackageData,
  buildImage: BuildImage,
): VideoFirstSeriesTab | null {
  const fetched = contentPackage.allEpisodes ?? [];
  const heroEpisode = contentPackage.allTabHeroOverride ?? fetched[0];
  if (!heroEpisode) {
    return null;
  }

  const heroSeries = episodeSeries(heroEpisode);
  const heroSeriesSlug = stegaClean(heroSeries?.slug ?? "").trim();
  if (!heroSeries || !heroSeriesSlug) {
    return null;
  }

  const hero = mapHeroEpisode(heroEpisode, buildImage);
  if (!hero) {
    return null;
  }

  const episodesOverride = contentPackage.allTabEpisodesOverride ?? [];
  const cardSource = episodesOverride.length > 0 ? episodesOverride : fetched;
  const episodes = cardSource
    .filter((episode) => episode._id !== heroEpisode._id)
    .flatMap((episode) => {
      const mapped = mapEpisode(episode, buildImage);
      return mapped ? [mapped] : [];
    });

  return {
    episodes,
    hero,
    id: "all",
    viewAllEpisodesHref: seriesHref(heroSeries._type, heroSeriesSlug),
  };
}

function mapSeriesTab(
  tab: SeriesTabData,
  buildImage: BuildImage,
): VideoFirstSeriesTab | null {
  const label = stegaClean(tab.title ?? "").trim();
  const slug = stegaClean(tab.slug ?? "").trim();
  if (!label || !slug) {
    return null;
  }

  const split = splitEpisodes(tab.episodes ?? [], buildImage);
  if (!split) {
    return null;
  }

  const artwork = buildImage(tab.coverArt, artworkImageBox);

  return {
    ...(artwork ? { artwork } : {}),
    episodes: split.rest,
    hero: split.hero,
    id: tab._id,
    label,
    viewAllEpisodesHref: seriesHref(tab._type, slug),
  };
}

export function mapVideoFirstContentPackage(
  contentPackage: VideoFirstPackageData,
  buildImage: BuildImage,
): VideoFirstContentPackageProps | null {
  const label = stegaClean(contentPackage.sectionHeader ?? "").trim();
  if (!label) {
    return null;
  }

  const allTab = mapAllTab(contentPackage, buildImage);
  const seriesTabs = (contentPackage.seriesTabs ?? []).flatMap((tab) => {
    const mapped = mapSeriesTab(tab, buildImage);
    return mapped ? [mapped] : [];
  });

  const tabs = [...(allTab ? [allTab] : []), ...seriesTabs];
  if (tabs.length === 0) {
    return null;
  }

  const viewAllHref = stegaClean(contentPackage.viewAllHref ?? "").trim();

  return {
    label,
    tabs,
    // The View All link is hidden when the editor leaves the URL empty.
    ...(viewAllHref ? { viewAllHref } : {}),
  };
}
