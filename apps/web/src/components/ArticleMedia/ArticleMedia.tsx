import { Image } from "@/components/Image/Image";
import type { ImageProps } from "@/components/Image/Image";
import { MediaCard } from "@/components/MediaCard/MediaCard";
import { cn } from "@/lib/cn";
import type { VideoOrientation } from "@nr/shared/video-orientation";

export type ArticleMediaImage = Readonly<{
  kind: "image";
  image: ImageProps;
  caption?: string;
}>;

export type ArticleMediaVideo = Readonly<{
  kind: "video";
  videoSrc: string;
  thumbnail: ImageProps;
  videoTitle?: string;
  orientation?: VideoOrientation;
  caption?: string;
}>;

export type ArticleMediaData = ArticleMediaImage | ArticleMediaVideo;

type ArticleMediaProps = ArticleMediaData & Readonly<{ className?: string }>;

export const ArticleMedia = ({ className, ...media }: ArticleMediaProps) => (
  <div
    className={cn("flex flex-col items-end gap-2", className)}
    data-testid="article-media"
  >
    {media.kind === "image" ? (
      <div className="relative aspect-5/3 w-full" aria-hidden="true">
        <Image {...media.image} alt="" className="size-full object-cover" />
      </div>
    ) : (
      <MediaCard
        frameClassName={
          media.orientation === "vertical" ? "aspect-9/16" : "aspect-720/437"
        }
        idleOverlay="play-button"
        mediaType="video"
        thumbnail={media.thumbnail}
        videoSrc={media.videoSrc}
        videoTitle={media.videoTitle}
      />
    )}
    {media.caption ? (
      <p className="body-xs-regular-italic" data-testid="article-media-caption">
        {media.caption}
      </p>
    ) : null}
  </div>
);

ArticleMedia.displayName = "ArticleMedia";
