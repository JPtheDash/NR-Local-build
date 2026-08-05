"use client";

import Script from "next/script";
import { useCallback, useEffect, useId, useRef } from "react";

import { cn } from "@/lib/cn";
import { DEFAULT_VIDEO_ORIENTATION } from "@nr/shared/video-orientation";
import type { VideoOrientation } from "@nr/shared/video-orientation";

import "./aniview.css";
import { getConfiguration, isAniviewConfigured } from "./aniview-config";
import type { AniviewVariant } from "./aniview-config";
import { ANIVIEW_SCRIPT_SRC, instantiateAniviewPlayer } from "./aniview-player";

type AniviewPlayerProps = Readonly<{
  url: string;
  variant: AniviewVariant;
  orientation?: VideoOrientation;
  title: string;
  className?: string;
  autoPlay?: boolean;
}>;

export const AniviewPlayer = ({
  url,
  variant,
  orientation = DEFAULT_VIDEO_ORIENTATION,
  title,
  className,
  autoPlay,
}: AniviewPlayerProps) => {
  // useId() embeds colons; strip them so the value is a clean target div id.
  const wrapperId = `aniview-${useId().replaceAll(":", "")}`;
  const wrapperRef = useRef<HTMLDivElement>(null);
  const hasInitialisedRef = useRef(false);

  const initialisePlayer = useCallback(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper || hasInitialisedRef.current) {
      return;
    }
    // A package renders its columns in both a mobile and a desktop tree, so the
    // same player mounts twice; a hidden wrapper (offsetParent === null) is skipped
    // so the SDK's single player lands in the visible one, not the hidden one.
    if (wrapper.offsetParent === null) {
      return;
    }
    // The SDK only lays out at 16:9 unless given a pixel box, so a portrait
    // player is sized from its container; horizontal players stay responsive.
    const box = wrapper.getBoundingClientRect();
    const size =
      box.width > 0
        ? { width: Math.round(box.width), height: Math.round(box.height) }
        : undefined;

    hasInitialisedRef.current = instantiateAniviewPlayer(
      getConfiguration({
        variant,
        orientation,
        videoUrl: url,
        position: wrapperId,
        size,
        autoPlay,
      }),
    );
  }, [autoPlay, orientation, url, variant, wrapperId]);

  const configured = isAniviewConfigured();

  // next/script dedupes the SDK by src, so onReady is unreliable across the two
  // mounts; instead poll for the shared global and init the visible wrapper once.
  useEffect(() => {
    if (!configured) {
      return;
    }
    if (window.com?.aniview?.player?.AniviewContentPlayer) {
      initialisePlayer();
      return;
    }
    const timer = window.setInterval(() => {
      if (window.com?.aniview?.player?.AniviewContentPlayer) {
        window.clearInterval(timer);
        initialisePlayer();
      }
    }, 150);
    return () => window.clearInterval(timer);
  }, [configured, initialisePlayer]);

  return (
    <figure className={cn("m-0 size-full", className)}>
      <figcaption className="sr-only">{title}</figcaption>
      <div
        ref={wrapperRef}
        id={wrapperId}
        data-orientation={orientation}
        data-testid="aniview-wrapper"
        // aniview-wrapper is the player mount hook targeted by aniview.css, not a utility class
        // eslint-disable-next-line better-tailwindcss/no-unknown-classes
        className="aniview-wrapper size-full"
      />
      {configured ? (
        <Script src={ANIVIEW_SCRIPT_SRC} strategy="lazyOnload" />
      ) : null}
    </figure>
  );
};

AniviewPlayer.displayName = "AniviewPlayer";
