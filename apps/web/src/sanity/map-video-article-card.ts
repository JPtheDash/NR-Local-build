import { stegaClean } from "next-sanity";

import type { ImageProps } from "@/components/Image/Image";
import type { sanityImageToProps } from "@/sanity/image";
import type { VideoOrientation } from "@nr/shared/video-orientation";

type BuildImage = typeof sanityImageToProps;

export type VideoArticleCardSource = Readonly<{
  _id?: string | null;
  title?: string | null;
  duration?: string | null;
  heroImage: Parameters<BuildImage>[0];
  featuredVideo?: Readonly<{
    url?: string | null;
    fileUrl?: string | null;
    orientation?: string | null;
  }> | null;
}>;

const clean = (value: string | null | undefined): string =>
  stegaClean(value ?? "").trim();

// MediaCard-ready props for a vertical video article. `videoSrc` feeds
// resolveVideoEmbedSource in MediaCard, so any supported platform plays.
export type VideoArticleCard = Readonly<{
  articleId: string;
  videoSrc: string;
  orientation: VideoOrientation;
  thumbnail: ImageProps;
  durationLabel?: string;
  videoTitle?: string;
}>;

const videoThumbnailBox = { width: 300, height: 533 } as const;

export function mapVideoArticleCard(
  article: VideoArticleCardSource | null | undefined,
  buildImage: BuildImage,
): VideoArticleCard | null {
  if (!article) {
    return null;
  }

  const { featuredVideo } = article;
  const articleId = clean(article._id);
  const videoSrc = clean(featuredVideo?.url) || clean(featuredVideo?.fileUrl);
  if (!articleId || !videoSrc) {
    return null;
  }

  const thumbnail = buildImage(article.heroImage, videoThumbnailBox);
  if (!thumbnail) {
    return null;
  }

  const orientation =
    clean(featuredVideo?.orientation) === "horizontal"
      ? "horizontal"
      : "vertical";
  const durationLabel = clean(article.duration);
  const videoTitle = clean(article.title);

  return {
    articleId,
    videoSrc,
    orientation,
    thumbnail,
    ...(durationLabel ? { durationLabel } : {}),
    ...(videoTitle ? { videoTitle } : {}),
  };
}
