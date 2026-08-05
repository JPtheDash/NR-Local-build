import { ArticleHeroCaption } from "@/components/ArticleHero/ArticleHeroCaption";
import { Image } from "@/components/Image/Image";
import type { ImageProps } from "@/components/Image/Image";
import { SlowArticleMediaVideo } from "@/components/SlowArticleMedia/SlowArticleMediaVideo";
import { cn } from "@/lib/cn";
import type { VideoOrientation } from "@nr/shared/video-orientation";

export type SlowArticleMediaImage = Readonly<{
  kind: "image";
  image: ImageProps;
  caption?: string;
}>;

export type SlowArticleMediaVideoData = Readonly<{
  kind: "video";
  url?: string;
  fileUrl?: string;
  thumbnail: ImageProps;
  orientation?: VideoOrientation;
  caption?: string;
}>;

export type SlowArticleMediaData =
  SlowArticleMediaImage | SlowArticleMediaVideoData;

type SlowArticleMediaProps = SlowArticleMediaData &
  Readonly<{ className?: string }>;

export const SlowArticleMedia = ({
  className,
  ...media
}: SlowArticleMediaProps) => (
  <div
    className={cn("flex flex-col gap-2", className)}
    data-testid="slow-article-media"
  >
    {media.kind === "image" ? (
      <div
        className="relative aspect-720/437 w-full lg:aspect-square"
        aria-hidden="true"
      >
        <Image {...media.image} alt="" className="size-full object-cover" />
      </div>
    ) : null}
    {media.kind === "video" && (media.url || media.fileUrl) ? (
      <SlowArticleMediaVideo
        orientation={media.orientation ?? "horizontal"}
        thumbnail={media.thumbnail}
        videoSrc={media.fileUrl ?? media.url ?? ""}
      />
    ) : null}
    <ArticleHeroCaption caption={media.caption} />
  </div>
);

SlowArticleMedia.displayName = "SlowArticleMedia";
