import { useCallback, useEffect, useRef } from "react";
import type { Ref } from "react";

import { useT } from "next-i18next/client";

import { MediaCardControls } from "@/components/MediaCard/MediaCardControls";
import { mediaCardFocusRingClass } from "@/components/MediaCard/media-card-shared";
import { playVideoElement } from "@/components/MediaCard/media-card-playback";
import { cn } from "@/lib/cn";

const assignVideoRef = (
  ref: Ref<HTMLVideoElement>,
  node: HTMLVideoElement | null,
) => {
  if (typeof ref === "function") {
    ref(node);
    return;
  }

  if (ref) {
    ref.current = node;
  }
};

const getBufferedRatio = (videoElement: HTMLVideoElement) => {
  if (videoElement.buffered.length === 0) {
    return 0;
  }
  if (!Number.isFinite(videoElement.duration) || videoElement.duration <= 0) {
    return 0;
  }

  const bufferedEnd = videoElement.buffered.end(
    videoElement.buffered.length - 1,
  );
  return Math.min(bufferedEnd / videoElement.duration, 1);
};

type MediaCardPlaybackProps = Readonly<{
  bufferedRatio: number;
  captionsSrc?: string;
  currentTime: number;
  durationSeconds: number;
  hideControls: boolean;
  isMuted: boolean;
  isPlaying: boolean;
  label: string;
  onBufferedRatioChange: (ratio: number) => void;
  onCurrentTimeChange: (time: number) => void;
  onDurationChange: (duration: number) => void;
  onMutedChange: (muted: boolean) => void;
  onPlayingChange: (playing: boolean) => void;
  onSeek: (value: string) => void;
  onToggleMute: () => void;
  onTogglePlay: () => void;
  playbackLabel: string;
  playButtonRef?: Ref<HTMLButtonElement>;
  playedRatio: number;
  posterSrc?: string;
  shouldAutoplay: boolean;
  videoRef: Ref<HTMLVideoElement>;
  videoSrc: string;
}>;

export const MediaCardPlayback = ({
  bufferedRatio,
  captionsSrc,
  currentTime,
  durationSeconds,
  hideControls,
  isMuted,
  isPlaying,
  label,
  onBufferedRatioChange,
  onCurrentTimeChange,
  onDurationChange,
  onMutedChange,
  onPlayingChange,
  onSeek,
  onToggleMute,
  onTogglePlay,
  playbackLabel,
  playButtonRef,
  playedRatio,
  posterSrc,
  shouldAutoplay,
  videoRef,
  videoSrc,
}: MediaCardPlaybackProps) => {
  const { t } = useT("media-card");
  const videoElementRef = useRef<HTMLVideoElement | null>(null);

  const setVideoRef = useCallback(
    (node: HTMLVideoElement | null) => {
      videoElementRef.current = node;
      assignVideoRef(videoRef, node);
    },
    [videoRef],
  );

  useEffect(() => {
    const video = videoElementRef.current;
    if (!video) {
      return;
    }

    const handleLoadedMetadata = () => {
      onDurationChange(video.duration || 0);
      onBufferedRatioChange(getBufferedRatio(video));
    };

    const handleProgress = () => {
      onBufferedRatioChange(getBufferedRatio(video));
    };

    const handlePause = () => {
      onPlayingChange(false);
    };

    const handlePlay = () => {
      onPlayingChange(true);
    };

    const handleTimeUpdate = () => {
      onCurrentTimeChange(video.currentTime || 0);
    };

    const handleVolumeChange = () => {
      onMutedChange(video.muted);
    };

    video.addEventListener("loadedmetadata", handleLoadedMetadata);
    video.addEventListener("pause", handlePause);
    video.addEventListener("play", handlePlay);
    video.addEventListener("progress", handleProgress);
    video.addEventListener("timeupdate", handleTimeUpdate);
    video.addEventListener("volumechange", handleVolumeChange);

    return () => {
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
      video.removeEventListener("pause", handlePause);
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("progress", handleProgress);
      video.removeEventListener("timeupdate", handleTimeUpdate);
      video.removeEventListener("volumechange", handleVolumeChange);
    };
  }, [
    onBufferedRatioChange,
    onCurrentTimeChange,
    onDurationChange,
    onMutedChange,
    onPlayingChange,
  ]);

  useEffect(() => {
    if (!shouldAutoplay) {
      return;
    }
    const video = videoElementRef.current;
    if (!video) {
      return;
    }

    const frame = requestAnimationFrame(() => {
      video.muted = true;
      onMutedChange(true);
      void playVideoElement(video, onPlayingChange);
    });

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [onMutedChange, onPlayingChange, shouldAutoplay]);

  return (
    <>
      <video
        ref={setVideoRef}
        aria-label={label}
        className="absolute inset-0 size-full object-cover"
        muted={isMuted}
        playsInline
        poster={posterSrc}
        preload="metadata"
        src={videoSrc}
        tabIndex={-1}
      >
        <track
          default
          kind="captions"
          label="Captions"
          src={captionsSrc ?? "/media-card-empty-captions.vtt"}
          srcLang="en"
        />
      </video>
      {hideControls ? (
        <button
          ref={playButtonRef}
          aria-label={t("togglePlayback")}
          className={cn(
            "absolute inset-0 z-20 cursor-pointer",
            mediaCardFocusRingClass,
          )}
          type="button"
          onClick={onTogglePlay}
        >
          <span className="sr-only">{t("togglePlayback")}</span>
        </button>
      ) : (
        <div className="relative z-20 mt-auto flex w-full shrink-0 flex-col gap-1">
          <MediaCardControls
            bufferedRatio={bufferedRatio}
            currentTime={currentTime}
            durationLabel={playbackLabel}
            isMuted={isMuted}
            isPlaying={isPlaying}
            max={durationSeconds}
            onSeek={onSeek}
            onToggleMute={onToggleMute}
            onTogglePlay={onTogglePlay}
            playButtonRef={playButtonRef}
            playedRatio={playedRatio}
          />
        </div>
      )}
    </>
  );
};

MediaCardPlayback.displayName = "MediaCardPlayback";
