import type {
  AuthorBioContentPackage,
  AuthorBioPoolEpisode,
} from "@/components/AuthorBioPage/author-bio-page-types";
import type { VideoFirstEpisode } from "@/components/VideoFirstContentPackage/video-first-content-package-types";

import type { MediaRowFallbackEyebrows } from "@/sanity/map-media-row-episodes";
import { mapMediaRowEpisodes } from "@/sanity/map-media-row-episodes";

type MediaPackage = Extract<
  AuthorBioContentPackage,
  { _type: "authorMediaContentPackage" }
>;

export type AuthorMediaFallbackEyebrows = MediaRowFallbackEyebrows;

export function mapAuthorMediaPackageEpisodes(
  contentPackage: Pick<MediaPackage, "featuredEpisodes">,
  latestEpisodes: AuthorBioPoolEpisode[],
  fallbackEyebrows: AuthorMediaFallbackEyebrows,
): VideoFirstEpisode[] {
  return mapMediaRowEpisodes(
    contentPackage.featuredEpisodes,
    latestEpisodes,
    fallbackEyebrows,
  );
}
