"use client";

import { useState } from "react";

import { useT } from "next-i18next/client";

import { Image } from "@/components/Image/Image";
import type { ImageProps } from "@/components/Image/Image";
import { MediaCard } from "@/components/MediaCard/MediaCard";
import { mediaCardFocusRingClass } from "@/components/MediaCard/media-card-shared";
import { MediaCardPlayButton } from "@/components/MediaCard/MediaCardPlayButton";
import { cn } from "@/lib/cn";
import type { VideoOrientation } from "@nr/shared/video-orientation";

type SlowArticleMediaVideoProps = Readonly<{
  orientation: VideoOrientation;
  thumbnail: ImageProps;
  videoSrc: string;
}>;

const videoFrameClassName = (orientation: VideoOrientation) =>
  orientation === "vertical"
    ? "aspect-9/16 w-full rounded-sm lg:h-full lg:w-auto"
    : "aspect-720/437 h-auto w-full rounded-sm";

export const SlowArticleMediaVideo = ({
  orientation,
  thumbnail,
  videoSrc,
}: SlowArticleMediaVideoProps) => {
  const { t } = useT("article-embeds");
  const [hasStarted, setHasStarted] = useState(false);

  return (
    <div
      className="themedark relative -mx-(--grid-margin) flex w-[calc(100%+2*var(--grid-margin))] items-center justify-center overflow-hidden rounded-none bg-black md:mx-0 md:w-full md:rounded-sm lg:aspect-square"
      data-testid="slow-article-media-video-frame"
    >
      <div
        className={videoFrameClassName(orientation)}
        data-testid="slow-article-media-video-inner"
      >
        {hasStarted ? (
          <MediaCard
            className="size-full"
            frameClassName="size-full"
            initialState="playing"
            mediaType="video"
            orientation={orientation}
            thumbnail={thumbnail}
            videoSrc={videoSrc}
            videoTitle={t("videoTitle")}
          />
        ) : (
          <Image
            {...thumbnail}
            alt={thumbnail.alt}
            className="size-full rounded-sm object-cover"
          />
        )}
      </div>
      {hasStarted ? null : (
        <>
          <button
            aria-label={t("watchVideo")}
            className={cn(
              "absolute inset-0 z-10 cursor-pointer",
              mediaCardFocusRingClass,
            )}
            type="button"
            onClick={() => setHasStarted(true)}
          >
            <span className="sr-only">{t("watchVideo")}</span>
          </button>
          <span className="pointer-events-none absolute bottom-4 left-4 z-20 lg:bottom-6 lg:left-6">
            <MediaCardPlayButton />
          </span>
        </>
      )}
    </div>
  );
};

SlowArticleMediaVideo.displayName = "SlowArticleMediaVideo";
