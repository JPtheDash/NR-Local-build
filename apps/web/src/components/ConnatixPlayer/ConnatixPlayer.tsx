"use client";

import { useAuth } from "@clerk/nextjs";
import { useEffect, useId } from "react";

import { env } from "@/env";
import { cn } from "@/lib/cn";
import { DEFAULT_VIDEO_ORIENTATION } from "@nr/shared/video-orientation";
import type { VideoOrientation } from "@nr/shared/video-orientation";

import {
  bootstrapConnatixScript,
  pingConnatixSessionInit,
  renderConnatixPlayer,
} from "./connatix-player";

type ConnatixPlayerProps = Readonly<{
  mediaId: string;
  orientation?: VideoOrientation;
  title: string;
  className?: string;
}>;

// The player id selects a Connatix "Video Player" — ads and playback
// behaviour are configured on the player in the Connatix dashboard. Each
// orientation has a signed-out player and an optional signed-in override.
const selectPlayerId = (
  orientation: VideoOrientation,
  isSignedIn: boolean,
): string | undefined => {
  if (orientation === "vertical") {
    return isSignedIn
      ? (env.NEXT_PUBLIC_CONNATIX_SIGNED_IN_VERTICAL_PLAYER_ID ??
          env.NEXT_PUBLIC_CONNATIX_VERTICAL_PLAYER_ID)
      : env.NEXT_PUBLIC_CONNATIX_VERTICAL_PLAYER_ID;
  }

  return isSignedIn
    ? (env.NEXT_PUBLIC_CONNATIX_SIGNED_IN_HORIZONTAL_PLAYER_ID ??
        env.NEXT_PUBLIC_CONNATIX_HORIZONTAL_PLAYER_ID)
    : env.NEXT_PUBLIC_CONNATIX_HORIZONTAL_PLAYER_ID;
};

export const ConnatixPlayer = ({
  mediaId,
  orientation = DEFAULT_VIDEO_ORIENTATION,
  title,
  className,
}: ConnatixPlayerProps) => {
  const renderId = useId();

  // The auth state picks the player, so wait for Clerk before mounting —
  // an early mount would always get the signed-out player.
  const { isLoaded, isSignedIn } = useAuth();

  const customerId = env.NEXT_PUBLIC_CONNATIX_CUSTOMER_ID;
  const playerId = selectPlayerId(orientation, isSignedIn === true);

  // The SDK inserts its player in front of the placeholder and leaves it in
  // place, so a new video (or a reader signing in mid-session) can tear the
  // running player down and render again into the same placeholder.
  useEffect(() => {
    if (!isLoaded || !customerId || !playerId) {
      return;
    }
    bootstrapConnatixScript(customerId, playerId);
    pingConnatixSessionInit(customerId, playerId);
    return renderConnatixPlayer({ playerId, mediaId, renderId });
  }, [customerId, isLoaded, mediaId, playerId, renderId]);

  return (
    <figure
      className={cn("m-0 size-full", className)}
      data-orientation={orientation}
      data-testid="connatix-player"
    >
      <figcaption className="sr-only">{title}</figcaption>
      <div className="size-full" data-testid="connatix-wrapper">
        {/* Placeholder the Connatix SDK inserts the player in front of. The
            SDK only looks the id up, and a non-JS type keeps React from
            warning about a script it will never execute. */}
        <script data-connatix id={renderId} type="text/plain" />
      </div>
    </figure>
  );
};

ConnatixPlayer.displayName = "ConnatixPlayer";
