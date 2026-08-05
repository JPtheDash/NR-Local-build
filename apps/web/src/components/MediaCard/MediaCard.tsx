"use client";

import { use, useCallback, useEffect, useId, useRef, useState } from "react";
import type { ComponentProps, ReactNode, Ref } from "react";

import { TrackingContext } from "@/components/AnalyticsProvider/tracking-context";
import { SpinnerIcon } from "@/components/icons/spinner";
import type {
  MediaCardHeadingTag as HeadingTag,
  MediaCardIdleOverlayVariant,
  MediaCardMediaType,
  MediaCardSize,
} from "@/components/MediaCard/media-card-shared";
import { MediaCardIdleOverlay } from "@/components/MediaCard/MediaCardIdleOverlay";
import type { MediaCardAvatar } from "@/components/MediaCard/MediaCardAvatars";
import { MediaCardCaption } from "@/components/MediaCard/MediaCardCaption";
import { getMediaCardDisplayState } from "@/components/MediaCard/media-card-display";
import {
  seekVideo as seekVideoPlayback,
  toggleMutedState as toggleMutedStatePlayback,
  togglePlayState as togglePlayStatePlayback,
} from "@/components/MediaCard/media-card-handlers";
import { playVideoElement } from "@/components/MediaCard/media-card-playback";
import { MediaCardStartedPlayer } from "@/components/MediaCard/MediaCardStartedPlayer";
import { createReadDepthState } from "@/lib/analytics/read-depth";
import {
  resolveVideoEmbedSource,
  resolveVideoEmbedSrc,
} from "@nr/shared/video-embed";
import { DEFAULT_VIDEO_ORIENTATION } from "@nr/shared/video-orientation";
import type { VideoOrientation } from "@nr/shared/video-orientation";
import { cn } from "@/lib/cn";
import { buildSpokenDuration } from "@/lib/spoken-duration";
import { cva } from "class-variance-authority";
import { useT } from "next-i18next/client";
import { Image } from "@/components/Image/Image";
import type { ImageProps } from "@/components/Image/Image";

type MediaCardTitlePlacement = "overlay" | "below";
type MediaCardInitialState = "idle" | "playing" | "paused";

export type { MediaCardAvatar } from "@/components/MediaCard/MediaCardAvatars";

const defaultSize: MediaCardSize = "md";
const defaultTitlePlacement: MediaCardTitlePlacement = "overlay";
const defaultInitialState: MediaCardInitialState = "idle";
const defaultMediaType: MediaCardMediaType = "video";
const defaultIdleOverlay: MediaCardIdleOverlayVariant = "duration-badge";
const defaultHeadingTag: HeadingTag = "h3";

const mediaFrameVariants = cva(
  "w-full relative flex flex-col justify-end overflow-hidden rounded-sm bg-black",
  {
    variants: {
      size: {
        lg: "aspect-4/5 p-6",
        md: "aspect-9/16 p-6",
        sm: "aspect-9/16 p-4",
        xs: "aspect-247/185 p-4",
      },
    },
    defaultVariants: {
      size: defaultSize,
    },
  },
);

type MediaThumbnailProps = Readonly<
  Pick<
    ImageProps,
    "alt" | "blurDataURL" | "height" | "placeholder" | "sizes" | "src" | "width"
  >
>;

export type MediaCardProps = Readonly<
  Omit<ComponentProps<"section">, "title"> & {
    /** The media article behind the video; keys playback analytics to the Recombee item. */
    articleId?: string;
    /** Recombee attribution for playback originating from a recommendation. */
    recommId?: string;
    /** Overlaid on the idle frame next to the duration badge. */
    avatars?: readonly MediaCardAvatar[];
    /** Title shown when `titlePlacement` is `below` (CMS "Alt Video Title" field). */
    belowVideoTitle?: string;
    captionsSrc?: string;
    durationLabel?: string;
    /** Rendered above the below-frame title. */
    eyebrow?: string;
    frameClassName?: string;
    /** Absolutely positioned content rendered inside the idle frame (e.g. series artwork). */
    frameOverlaySlot?: ReactNode;
    headingTag?: HeadingTag;
    /** Chromeless video-card playback: no player controls, ad-free Aniview, click to play/pause. */
    hideControls?: boolean;
    idleOverlay?: MediaCardIdleOverlayVariant;
    initialMuted?: boolean;
    initialState?: MediaCardInitialState;
    mediaType?: MediaCardMediaType;
    /** Selects the Aniview vertical config for portrait videos. */
    orientation?: VideoOrientation;
    size?: MediaCardSize;
    thumbnail: MediaThumbnailProps;
    /** When set, the below-frame title navigates here instead of starting playback. */
    titleHref?: string;
    titlePlacement?: MediaCardTitlePlacement;
    videoSrc: string;
    /** Title shown on the card overlay (CMS "Video Title" field). */
    videoTitle?: string;
  }
>;

const resolveCardTitle = ({
  belowVideoTitle,
  titlePlacement,
  videoTitle,
}: {
  belowVideoTitle?: string;
  titlePlacement: MediaCardTitlePlacement;
  videoTitle?: string;
}) => {
  if (titlePlacement === "below") {
    return belowVideoTitle ?? videoTitle ?? "";
  }
  return videoTitle ?? belowVideoTitle ?? "";
};

const getPlayLabel = (
  translate: (key: string, options?: { title: string }) => string,
  cardTitle: string,
) =>
  cardTitle
    ? translate("playVideoWithTitle", { title: cardTitle })
    : translate("playVideo");

type MediaCardFrameProps = Readonly<{
  avatars?: readonly MediaCardAvatar[];
  bufferedRatio: number;
  captionsSrc?: string;
  cardTitle: string;
  connatixMediaId?: string;
  currentTime: number;
  durationBadgeLabel: string;
  durationLabel?: string;
  durationSeconds: number;
  embedSrc?: string;
  embedTitle: string;
  frameOverlaySlot?: ReactNode;
  hasStarted: boolean;
  headingTag: HeadingTag;
  hideControls: boolean;
  idleOverlay: MediaCardIdleOverlayVariant;
  isAniview: boolean;
  isLoading: boolean;
  mediaType: MediaCardMediaType;
  orientation: VideoOrientation;
  initialIsPlaying: boolean;
  isMuted: boolean;
  isPlaying: boolean;
  onBufferedRatioChange: (ratio: number) => void;
  onEmbedLoad: () => void;
  onCurrentTimeChange: (time: number) => void;
  onDurationChange: (duration: number) => void;
  onMutedChange: (muted: boolean) => void;
  onPlay: () => void;
  onPlayingChange: (playing: boolean) => void;
  onSeek: (value: string) => void;
  onToggleMute: () => void;
  onTogglePlay: () => void;
  playbackLabel: string;
  playButtonRef: Ref<HTMLButtonElement>;
  playLabel: string;
  playedRatio: number;
  posterSrc?: string;
  showOverlayTitle: boolean;
  size: MediaCardSize;
  frameClassName?: string;
  thumbnail: MediaThumbnailProps;
  videoLabel: string;
  videoRef: (node: HTMLVideoElement | null) => void;
  videoSrc: string;
}>;

const MediaCardFrame = ({
  avatars,
  bufferedRatio,
  captionsSrc,
  cardTitle,
  connatixMediaId,
  currentTime,
  durationBadgeLabel,
  durationLabel,
  durationSeconds,
  embedSrc,
  embedTitle,
  frameClassName,
  frameOverlaySlot,
  hasStarted,
  headingTag,
  hideControls,
  idleOverlay,
  isAniview,
  isLoading,
  mediaType,
  orientation,
  initialIsPlaying,
  isMuted,
  isPlaying,
  onBufferedRatioChange,
  onCurrentTimeChange,
  onDurationChange,
  onEmbedLoad,
  onMutedChange,
  onPlay,
  onPlayingChange,
  onSeek,
  onToggleMute,
  onTogglePlay,
  playbackLabel,
  playButtonRef,
  playLabel,
  playedRatio,
  posterSrc,
  showOverlayTitle,
  size,
  thumbnail,
  videoLabel,
  videoRef,
  videoSrc,
}: MediaCardFrameProps) => {
  const thumbnailBlurProps =
    thumbnail.placeholder === "blur" && thumbnail.blurDataURL
      ? {
          blurDataURL: thumbnail.blurDataURL,
          placeholder: thumbnail.placeholder,
        }
      : {};

  return (
    <div
      className={cn(
        mediaFrameVariants({ size }),
        frameClassName,
        (!hasStarted || hideControls) && "cursor-pointer",
      )}
    >
      {hasStarted ? (
        <MediaCardStartedPlayer
          bufferedRatio={bufferedRatio}
          captionsSrc={captionsSrc}
          connatixMediaId={connatixMediaId}
          currentTime={currentTime}
          durationSeconds={durationSeconds}
          embedSrc={embedSrc}
          embedTitle={embedTitle}
          hideControls={hideControls}
          initialIsPlaying={initialIsPlaying}
          isAniview={isAniview}
          isMuted={isMuted}
          isPlaying={isPlaying}
          orientation={orientation}
          playbackLabel={playbackLabel}
          playButtonRef={playButtonRef}
          playedRatio={playedRatio}
          posterSrc={posterSrc}
          videoLabel={videoLabel}
          videoRef={videoRef}
          videoSrc={videoSrc}
          onBufferedRatioChange={onBufferedRatioChange}
          onCurrentTimeChange={onCurrentTimeChange}
          onDurationChange={onDurationChange}
          onEmbedLoad={onEmbedLoad}
          onMutedChange={onMutedChange}
          onPlayingChange={onPlayingChange}
          onSeek={onSeek}
          onToggleMute={onToggleMute}
          onTogglePlay={onTogglePlay}
        />
      ) : null}

      {hasStarted && isLoading ? (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black">
          <SpinnerIcon className="size-8 text-white" />
        </div>
      ) : null}

      {hasStarted ? null : (
        <Image
          alt=""
          className="absolute inset-0 size-full object-cover"
          height={thumbnail.height}
          loading="lazy"
          sizes={thumbnail.sizes}
          src={thumbnail.src}
          width={thumbnail.width}
          {...thumbnailBlurProps}
        />
      )}

      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 bg-linear-to-b from-(--gradient-overlay-primary-stop-1) to-(--gradient-overlay-primary-stop-2) transition-opacity motion-reduce:transition-none",
          hasStarted && "opacity-0",
        )}
      />

      {hasStarted ? null : (
        <MediaCardIdleOverlay
          avatars={avatars}
          cardTitle={cardTitle}
          durationBadgeLabel={durationBadgeLabel}
          durationLabel={durationLabel}
          headingTag={headingTag}
          idleOverlay={idleOverlay}
          mediaType={mediaType}
          showOverlayTitle={showOverlayTitle}
          playLabel={playLabel}
          onPlay={onPlay}
          size={size}
        />
      )}

      {hasStarted ? null : frameOverlaySlot}
    </div>
  );
};

export const MediaCard = ({
  articleId,
  avatars,
  belowVideoTitle,
  captionsSrc,
  className,
  durationLabel,
  eyebrow,
  frameClassName,
  frameOverlaySlot,
  headingTag = defaultHeadingTag,
  hideControls = false,
  idleOverlay = defaultIdleOverlay,
  initialMuted = false,
  initialState = defaultInitialState,
  mediaType = defaultMediaType,
  orientation = DEFAULT_VIDEO_ORIENTATION,
  recommId,
  size = defaultSize,
  thumbnail,
  titleHref,
  titlePlacement = defaultTitlePlacement,
  videoSrc,
  videoTitle,
  ...sectionProps
  // eslint-disable-next-line complexity
}: MediaCardProps) => {
  const { t } = useT("media-card");
  const { t: tDuration } = useT("media-duration");
  const playbackRef = useRef<HTMLVideoElement>(null);
  const shouldStartPlaybackRef = useRef(false);
  const shouldFocusPlayButtonRef = useRef(false);
  const belowTitleHeadingId = useId();
  const initialIsPlaying = initialState === "playing";

  const [hasStarted, setHasStarted] = useState(initialState !== "idle");
  const [isPlayerLoading, setIsPlayerLoading] = useState(
    initialState !== "idle",
  );
  const [isPlaying, setIsPlaying] = useState(initialIsPlaying);
  const [isMuted, setIsMuted] = useState(initialMuted);
  const [currentTime, setCurrentTime] = useState(0);
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [bufferedRatio, setBufferedRatio] = useState(0);
  const cardTitle = resolveCardTitle({
    belowVideoTitle,
    titlePlacement,
    videoTitle,
  });
  const playLabel = getPlayLabel(t, cardTitle);
  const durationBadgeLabel = tDuration("videoBadgeLabel", {
    spokenDuration: durationLabel
      ? buildSpokenDuration(durationLabel, tDuration)
      : "",
  });
  const embedSrc = resolveVideoEmbedSrc(videoSrc, { autoplay: true });
  const resolvedSource = resolveVideoEmbedSource({ url: videoSrc });
  const isAniview = resolvedSource?.kind === "aniview";
  const connatixMediaId =
    resolvedSource?.kind === "connatix" ? resolvedSource.mediaId : undefined;
  const { playbackLabel, playedRatio, posterSrc, videoLabel } =
    getMediaCardDisplayState({
      cardTitle,
      currentTime,
      durationLabel,
      durationSeconds,
      thumbnailSrc: thumbnail.src,
    });
  const accessibleVideoLabel = videoLabel || t("videoFrameTitle");
  const embedTitle = accessibleVideoLabel;

  // Optional so the card renders outside <AnalyticsProvider> (Storybook, tests).
  const track = use(TrackingContext);
  const progressStateRef = useRef(createReadDepthState());
  const hasTrackedStartRef = useRef(false);
  const sentProgressMaxRef = useRef(false);
  const watchedSecondsRef = useRef(0);
  const lastPlaybackTimeRef = useRef<number | undefined>(undefined);
  const videoEventProperties = {
    videoSrc,
    ...(cardTitle ? { videoTitle: cardTitle } : {}),
    ...(articleId ? { articleId } : {}),
    ...(recommId ? { recommId } : {}),
  };

  const trackPlaybackStarted = () => {
    if (!track || hasTrackedStartRef.current) {
      return;
    }
    hasTrackedStartRef.current = true;
    track({
      type: "video_playback_started",
      properties: {
        ...videoEventProperties,
        playbackMode: embedSrc ? "embed" : "native",
      },
    });
  };

  const handleCurrentTimeChange = (time: number) => {
    setCurrentTime(time);
    if (!track || durationSeconds <= 0) {
      return;
    }
    // Small forward deltas are real playback; seeks jump further and count for nothing.
    const lastTime = lastPlaybackTimeRef.current;
    lastPlaybackTimeRef.current = time;
    if (lastTime !== undefined) {
      const delta = time - lastTime;
      if (delta > 0 && delta <= 1.5) {
        watchedSecondsRef.current += delta;
      }
    }
    const percent = Math.min(100, Math.round((time / durationSeconds) * 100));
    const progress = progressStateRef.current.cross(percent);
    if (progress !== undefined) {
      const timeSpentSeconds = Math.round(watchedSecondsRef.current);
      track({
        type: "video_progress_watermark",
        properties: {
          ...videoEventProperties,
          progress,
          ...(timeSpentSeconds > 0 ? { timeSpentSeconds } : {}),
        },
      });
    }
  };

  useEffect(() => {
    if (!track) {
      return;
    }

    // Mirrors ReadDepthTracker: the single session max goes to the CDP on
    // tab-hide, which is more reliable than beforeunload on mobile.
    const handleVisibilityChange = () => {
      if (document.visibilityState !== "hidden" || sentProgressMaxRef.current) {
        return;
      }
      // A positive max proves playback happened; idle cards stay silent.
      const progress = progressStateRef.current.max();
      if (progress <= 0) {
        return;
      }
      sentProgressMaxRef.current = true;
      track(
        {
          type: "video_progress_max",
          properties: {
            videoSrc,
            ...(cardTitle ? { videoTitle: cardTitle } : {}),
            ...(articleId ? { articleId } : {}),
            ...(recommId ? { recommId } : {}),
            progress,
          },
        },
        { beacon: true },
      );
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [articleId, cardTitle, recommId, track, videoSrc]);

  const playVideo = () => {
    trackPlaybackStarted();
    shouldStartPlaybackRef.current = true;
    shouldFocusPlayButtonRef.current = true;
    setIsPlayerLoading(true);
    setHasStarted(true);
  };

  const handlePlayingChange = (playing: boolean) => {
    setIsPlaying(playing);
    if (playing) {
      setIsPlayerLoading(false);
    }
  };

  const handleEmbedLoad = () => {
    setIsPlayerLoading(false);
  };

  // Aniview exposes no ready signal, so reveal it (and recover from a stuck
  // load) on a fallback after native `playing` / embed `load` would have fired.
  useEffect(() => {
    if (!hasStarted || !isPlayerLoading) {
      return;
    }
    const timer = window.setTimeout(() => setIsPlayerLoading(false), 3000);
    return () => window.clearTimeout(timer);
  }, [hasStarted, isPlayerLoading]);

  const setPlayButtonRef = useCallback((node: HTMLButtonElement | null) => {
    if (node && shouldFocusPlayButtonRef.current) {
      shouldFocusPlayButtonRef.current = false;
      node.focus();
    }
  }, []);

  const setPlaybackRef = useCallback((node: HTMLVideoElement | null) => {
    playbackRef.current = node;
    if (!node || !shouldStartPlaybackRef.current) {
      return;
    }

    shouldStartPlaybackRef.current = false;
    void playVideoElement(node, setIsPlaying);
  }, []);

  const togglePlayState = () => {
    togglePlayStatePlayback({
      isPlaying,
      onPlayVideo: playVideo,
      playbackRef,
      setIsPlaying,
    });
  };

  const toggleMutedState = () => {
    toggleMutedStatePlayback({ playbackRef, setIsMuted });
  };

  const seekVideo = (value: string) => {
    seekVideoPlayback({
      durationSeconds,
      playbackRef,
      setCurrentTime,
      value,
    });
  };

  const showOverlayTitle = titlePlacement === "overlay";
  const showBelowTitle = titlePlacement === "below" && Boolean(cardTitle);

  return (
    <section
      aria-label={accessibleVideoLabel}
      aria-roledescription="video"
      className={cn("group/media-card flex w-full flex-col gap-5", className)}
      {...sectionProps}
    >
      <MediaCardFrame
        avatars={avatars}
        bufferedRatio={bufferedRatio}
        captionsSrc={captionsSrc}
        cardTitle={cardTitle}
        connatixMediaId={connatixMediaId}
        currentTime={currentTime}
        durationBadgeLabel={durationBadgeLabel}
        durationLabel={durationLabel}
        durationSeconds={durationSeconds}
        embedSrc={embedSrc}
        embedTitle={embedTitle}
        frameClassName={frameClassName}
        frameOverlaySlot={frameOverlaySlot}
        hasStarted={hasStarted}
        headingTag={headingTag}
        hideControls={hideControls}
        idleOverlay={idleOverlay}
        isAniview={isAniview}
        isLoading={isPlayerLoading}
        mediaType={mediaType}
        orientation={orientation}
        initialIsPlaying={initialIsPlaying}
        isMuted={isMuted}
        isPlaying={isPlaying}
        playbackLabel={playbackLabel}
        playButtonRef={setPlayButtonRef}
        playLabel={playLabel}
        playedRatio={playedRatio}
        posterSrc={posterSrc}
        showOverlayTitle={showOverlayTitle}
        size={size}
        thumbnail={thumbnail}
        videoLabel={accessibleVideoLabel}
        videoRef={setPlaybackRef}
        videoSrc={videoSrc}
        onBufferedRatioChange={setBufferedRatio}
        onCurrentTimeChange={handleCurrentTimeChange}
        onDurationChange={setDurationSeconds}
        onEmbedLoad={handleEmbedLoad}
        onMutedChange={setIsMuted}
        onPlay={playVideo}
        onPlayingChange={handlePlayingChange}
        onSeek={seekVideo}
        onToggleMute={toggleMutedState}
        onTogglePlay={togglePlayState}
      />

      <MediaCardCaption
        cardTitle={cardTitle}
        eyebrow={eyebrow}
        headingId={belowTitleHeadingId}
        headingTag={headingTag}
        playLabel={playLabel}
        showBelowTitle={showBelowTitle}
        size={size}
        titleHref={titleHref}
        onPlay={playVideo}
      />
    </section>
  );
};

MediaCard.displayName = "MediaCard";
