import { stegaClean } from "next-sanity";

import type { AuthorBioPoolEpisode } from "@/components/AuthorBioPage/author-bio-page-types";
import type { VideoFirstEpisode } from "@/components/VideoFirstContentPackage/video-first-content-package-types";

import { sanityImageToProps } from "@/sanity/image";
import { mapEpisode } from "@/sanity/map-video-first-content-package";

export type MediaRowFallbackEyebrows = Readonly<{
  audio: string;
  video: string;
}>;

const EPISODE_COUNT = 4;

// The episode card requires a series-title eyebrow; a stand-alone
// video/podcast article gets a media-type eyebrow instead of being dropped.
const withEyebrowFallback = (
  episode: AuthorBioPoolEpisode,
  fallbacks: MediaRowFallbackEyebrows,
): AuthorBioPoolEpisode => {
  if (episode.podcastSeries ?? episode.videoSeries) {
    return episode;
  }
  const isPodcast = stegaClean(episode.articleType ?? "") === "podcast";
  return {
    ...episode,
    videoSeries: {
      _id: `${episode._id}-media-type`,
      _type: "videoSeries",
      title: isPodcast ? fallbacks.audio : fallbacks.video,
      slug: null,
      coverArt: null,
    },
  };
};

/**
 * Fills a media row from curated episodes first and a recency-ordered pool
 * after, up to the four cards the row shows.
 */
export function mapMediaRowEpisodes(
  featuredEpisodes: readonly AuthorBioPoolEpisode[] | null | undefined,
  latestEpisodes: readonly AuthorBioPoolEpisode[],
  fallbackEyebrows: MediaRowFallbackEyebrows,
): VideoFirstEpisode[] {
  const candidates = [...(featuredEpisodes ?? []), ...latestEpisodes];

  const episodes: VideoFirstEpisode[] = [];
  const usedIds = new Set<string>();
  for (const episode of candidates) {
    if (episodes.length >= EPISODE_COUNT) {
      break;
    }
    if (!usedIds.has(episode._id)) {
      const mapped = mapEpisode(
        withEyebrowFallback(episode, fallbackEyebrows),
        sanityImageToProps,
      );
      if (mapped) {
        usedIds.add(episode._id);
        episodes.push(mapped);
      }
    }
  }

  return episodes;
}
