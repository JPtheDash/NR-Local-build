import { afterEach, describe, expect, it, vi } from "vitest";

import type { AniviewPlayerConfig } from "./aniview-config";
import { instantiateAniviewPlayer } from "./aniview-player";

const config = {
  adConfig: {},
  content: { contents: [{ url: "https://aniview.com/video/abc" }] },
  position: "aniview-1",
} satisfies AniviewPlayerConfig;

const nextContent = vi.fn();

function createMockPlayer() {
  return { nextContent };
}

afterEach(() => {
  delete window.com;
});

describe("instantiateAniviewPlayer", () => {
  it("constructs the player and starts playback when the SDK is present", () => {
    const AniviewContentPlayer = vi.fn(createMockPlayer);
    Object.assign(window, {
      com: { aniview: { player: { AniviewContentPlayer } } },
    });

    expect(instantiateAniviewPlayer(config)).toBe(true);
    expect(AniviewContentPlayer).toHaveBeenCalledWith(config);
    expect(nextContent).toHaveBeenCalledOnce();
  });

  it("returns false when the SDK has not loaded", () => {
    expect(instantiateAniviewPlayer(config)).toBe(false);
  });
});
