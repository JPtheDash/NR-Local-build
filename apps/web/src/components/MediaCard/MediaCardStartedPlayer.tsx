import type { Ref } from "react";

import { AniviewPlayer } from "@/components/AniviewPlayer/AniviewPlayer";
import { ConnatixPlayer } from "@/components/ConnatixPlayer/ConnatixPlayer";
import { MediaCardEmbed } from "@/components/MediaCard/MediaCardEmbed";
import { MediaCardPlayback } from "@/components/MediaCard/MediaCardPlayback";
import type { VideoOrientation } from "@nr/shared/video-orientation";

type MediaCardStartedPlayerProps = Readonly<{
  bufferedRatio: number;
  captionsSrc?: string;
  connatixMediaId?: string;
  currentTime: number;
  durationSeconds: number;
  embedSrc?: string;
  embedTitle: string;
  hideControls: boolean;
  initialIsPlaying: boolean;
  isAniview: boolean;
  isMuted: boolean;
  isPlaying: boolean;
  orientation: VideoOrientation;
  playbackLabel: string;
  playButtonRef: Ref<HTMLButtonElement>;
  playedRatio: number;
  posterSrc?: string;
  videoLabel: string;
  videoRef: (node: HTMLVideoElement | null) => void;
  videoSrc: string;
  onBufferedRatioChange: (ratio: number) => void;
  onCurrentTimeChange: (time: number) => void;
  onDurationChange: (duration: number) => void;
  onEmbedLoad: () => void;
  onMutedChange: (muted: boolean) => void;
  onPlayingChange: (playing: boolean) => void;
  onSeek: (value: string) => void;
  onToggleMute: () => void;
  onTogglePlay: () => void;
}>;

/** The mounted player once the user has started playback; picks the renderer by platform. */
export const MediaCardStartedPlayer = ({
  bufferedRatio,
  captionsSrc,
  connatixMediaId,
  currentTime,
  durationSeconds,
  embedSrc,
  embedTitle,
  hideControls,
  initialIsPlaying,
  isAniview,
  isMuted,
  isPlaying,
  orientation,
  playbackLabel,
  playButtonRef,
  playedRatio,
  posterSrc,
  videoLabel,
  videoRef,
  videoSrc,
  onBufferedRatioChange,
  onCurrentTimeChange,
  onDurationChange,
  onEmbedLoad,
  onMutedChange,
  onPlayingChange,
  onSeek,
  onToggleMute,
  onTogglePlay,
}: MediaCardStartedPlayerProps) => {
  if (isAniview) {
    return (
      <AniviewPlayer
        url={videoSrc}
        variant={hideControls ? "card" : "hero"}
        orientation={orientation}
        title={embedTitle}
        className="absolute inset-0"
        autoPlay
      />
    );
  }

  if (connatixMediaId) {
    return (
      <ConnatixPlayer
        mediaId={connatixMediaId}
        orientation={orientation}
        title={embedTitle}
        className="absolute inset-0"
      />
    );
  }

  if (embedSrc) {
    return (
      <MediaCardEmbed src={embedSrc} title={embedTitle} onLoad={onEmbedLoad} />
    );
  }

  return (
    <MediaCardPlayback
      bufferedRatio={bufferedRatio}
      captionsSrc={captionsSrc}
      currentTime={currentTime}
      durationSeconds={durationSeconds}
      hideControls={hideControls}
      isMuted={isMuted}
      isPlaying={isPlaying}
      label={videoLabel}
      playbackLabel={playbackLabel}
      playButtonRef={playButtonRef}
      playedRatio={playedRatio}
      posterSrc={posterSrc}
      shouldAutoplay={initialIsPlaying}
      videoRef={videoRef}
      videoSrc={videoSrc}
      onBufferedRatioChange={onBufferedRatioChange}
      onCurrentTimeChange={onCurrentTimeChange}
      onDurationChange={onDurationChange}
      onMutedChange={onMutedChange}
      onPlayingChange={onPlayingChange}
      onSeek={onSeek}
      onToggleMute={onToggleMute}
      onTogglePlay={onTogglePlay}
    />
  );
};

MediaCardStartedPlayer.displayName = "MediaCardStartedPlayer";
