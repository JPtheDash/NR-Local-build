import type { AniviewPlayerConfig } from "./aniview-config";

export const ANIVIEW_SCRIPT_SRC =
  "https://player.avplayer.com/script/2/v/avcplayer.js";

type AniviewContentPlayer = { nextContent: () => void };

type AniviewContentPlayerConstructor = new (
  config: AniviewPlayerConfig,
) => AniviewContentPlayer;

declare global {
  interface Window {
    com?: {
      aniview?: {
        player?: { AniviewContentPlayer?: AniviewContentPlayerConstructor };
      };
    };
  }
}

/**
 * Instantiates the Aniview player against the config's target div. Returns
 * whether the SDK was present — callers use this to avoid re-attempting.
 */
export const instantiateAniviewPlayer = (
  config: AniviewPlayerConfig,
): boolean => {
  const AniviewContentPlayer =
    window.com?.aniview?.player?.AniviewContentPlayer;
  if (!AniviewContentPlayer) {
    return false;
  }

  const player = new AniviewContentPlayer(config);
  player.nextContent();
  return true;
};
