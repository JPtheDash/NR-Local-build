"use client";

import type { Ref } from "react";

import { PauseIcon } from "@/components/icons/pause";
import { PlayIcon } from "@/components/icons/play";
import { SoundIcon } from "@/components/icons/sound";
import { SoundMuteIcon } from "@/components/icons/sound-mute";
import { cn } from "@/lib/cn";
import { useT } from "next-i18next/client";

const mediaCardFocusRingClass = cn(
  "outline-none focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--colors-border-focus-outer) focus-visible:outline-dashed",
);

const mediaCardControlFocusClass = cn(
  mediaCardFocusRingClass,
  "focus-visible:rounded-base focus-visible:outline-offset-[3px]",
);

const seekSliderClassName = cn(
  "absolute inset-0 m-0 size-full cursor-pointer appearance-none bg-transparent p-0",
  "[&::-moz-range-thumb]:size-0 [&::-moz-range-thumb]:border-0",
  "[&::-moz-range-track]:bg-transparent",
  "[&::-webkit-slider-runnable-track]:bg-transparent",
  "[&::-webkit-slider-thumb]:size-0",
  mediaCardFocusRingClass,
);

const playbackDurationClassName = cn(
  "shrink-0 label-sm-regular whitespace-nowrap text-white",
);

type MediaCardControlsProps = Readonly<{
  bufferedRatio: number;
  currentTime: number;
  durationLabel: string;
  isMuted: boolean;
  isPlaying: boolean;
  max: number;
  onSeek: (value: string) => void;
  onToggleMute: () => void;
  onTogglePlay: () => void;
  playButtonRef?: Ref<HTMLButtonElement>;
  playedRatio: number;
}>;

export const MediaCardControls = ({
  bufferedRatio,
  currentTime,
  durationLabel,
  isMuted,
  isPlaying,
  max,
  onSeek,
  onToggleMute,
  onTogglePlay,
  playButtonRef,
  playedRatio,
}: MediaCardControlsProps) => {
  const { t } = useT("media-card");

  return (
    <div className="flex w-full shrink-0 flex-col gap-1">
      <div className="flex w-full shrink-0 items-center justify-between rounded-full py-1">
        <div className="flex shrink-0 items-center gap-2">
          <button
            ref={playButtonRef}
            aria-label={isPlaying ? t("pauseVideo") : t("playVideo")}
            aria-pressed={isPlaying}
            className={cn(
              "inline-flex size-4 shrink-0 items-center justify-center text-white",
              mediaCardControlFocusClass,
            )}
            type="button"
            onClick={onTogglePlay}
          >
            {isPlaying ? <PauseIcon /> : <PlayIcon />}
          </button>
          <p className={playbackDurationClassName}>{durationLabel}</p>
        </div>
        <button
          aria-label={isMuted ? t("unmuteVideo") : t("muteVideo")}
          aria-pressed={isMuted}
          className={cn(
            "inline-flex size-4 shrink-0 items-center justify-center text-white",
            mediaCardControlFocusClass,
          )}
          type="button"
          onClick={onToggleMute}
        >
          {isMuted ? <SoundMuteIcon /> : <SoundIcon />}
        </button>
      </div>

      <div
        className={cn(
          "relative h-1 w-full shrink-0 overflow-hidden rounded-full",
          "bg-(--brand-color-primary-alpha-8-30)",
        )}
      >
        <div
          aria-hidden="true"
          className={cn(
            "absolute inset-y-0 left-0 rounded-full",
            "bg-(--brand-color-primary-7)/50",
          )}
          data-testid="media-card-buffered"
          style={{ width: `${bufferedRatio * 100}%` }}
        />
        <div
          aria-hidden="true"
          className={cn(
            "absolute inset-y-0 left-0 rounded-full",
            "bg-(--brand-color-primary-7)",
          )}
          style={{ width: `${playedRatio * 100}%` }}
        />
        <input
          aria-label={t("seekProgress")}
          aria-valuetext={durationLabel}
          className={seekSliderClassName}
          max={max}
          min={0}
          step={0.1}
          type="range"
          value={currentTime}
          onChange={(event) => {
            onSeek(event.currentTarget.value);
          }}
          onInput={(event) => {
            onSeek(event.currentTarget.value);
          }}
        />
      </div>
    </div>
  );
};

MediaCardControls.displayName = "MediaCardControls";
