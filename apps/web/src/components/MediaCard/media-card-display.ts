import type { ImageProps } from "@/components/Image/Image";

const formatPlaybackTime = (seconds: number) => {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return "0:00";
  }

  const roundedSeconds = Math.floor(seconds);
  const minutes = Math.floor(roundedSeconds / 60);
  const remainingSeconds = roundedSeconds % 60;
  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
};

type MediaCardDisplayInput = Readonly<{
  cardTitle: string;
  currentTime: number;
  durationLabel?: string;
  durationSeconds: number;
  thumbnailSrc: ImageProps["src"];
}>;

export const getMediaCardDisplayState = ({
  cardTitle,
  currentTime,
  durationLabel,
  durationSeconds,
  thumbnailSrc,
}: MediaCardDisplayInput) => {
  const playedRatio =
    durationSeconds > 0 ? Math.min(currentTime / durationSeconds, 1) : 0;
  const resolvedDurationLabel =
    durationSeconds > 0
      ? formatPlaybackTime(durationSeconds)
      : durationLabel || formatPlaybackTime(0);

  return {
    playedRatio,
    playbackLabel: `${formatPlaybackTime(currentTime)}/${resolvedDurationLabel}`,
    posterSrc: typeof thumbnailSrc === "string" ? thumbnailSrc : undefined,
    videoLabel: cardTitle || durationLabel || "",
  };
};
