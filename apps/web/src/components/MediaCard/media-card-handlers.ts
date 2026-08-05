import type { RefObject } from "react";

import { playVideoElement } from "@/components/MediaCard/media-card-playback";

type TogglePlayStateInput = Readonly<{
  isPlaying: boolean;
  onPlayVideo: () => void;
  playbackRef: RefObject<HTMLVideoElement | null>;
  setIsPlaying: (playing: boolean) => void;
}>;

export const togglePlayState = ({
  isPlaying,
  onPlayVideo,
  playbackRef,
  setIsPlaying,
}: TogglePlayStateInput) => {
  if (isPlaying) {
    playbackRef.current?.pause();
    setIsPlaying(false);
    return;
  }

  const currentVideo = playbackRef.current;
  if (currentVideo) {
    void playVideoElement(currentVideo, setIsPlaying);
    return;
  }

  onPlayVideo();
};

type ToggleMutedStateInput = Readonly<{
  playbackRef: RefObject<HTMLVideoElement | null>;
  setIsMuted: (muted: boolean) => void;
}>;

export const toggleMutedState = ({
  playbackRef,
  setIsMuted,
}: ToggleMutedStateInput) => {
  const currentVideo = playbackRef.current;
  if (!currentVideo) {
    return;
  }

  const nextMuted = !currentVideo.muted;
  currentVideo.muted = nextMuted;
  setIsMuted(nextMuted);
};

type SeekVideoInput = Readonly<{
  durationSeconds: number;
  playbackRef: RefObject<HTMLVideoElement | null>;
  setCurrentTime: (time: number) => void;
  value: string;
}>;

export const seekVideo = ({
  durationSeconds,
  playbackRef,
  setCurrentTime,
  value,
}: SeekVideoInput) => {
  const currentVideo = playbackRef.current;
  if (!currentVideo) {
    return;
  }
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) {
    return;
  }

  const nextTime = Number.parseFloat(value);
  if (Number.isNaN(nextTime)) {
    return;
  }

  currentVideo.currentTime = nextTime;
  setCurrentTime(nextTime);
};
