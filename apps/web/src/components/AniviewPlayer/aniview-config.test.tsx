import { beforeEach, describe, expect, it, vi } from "vitest";

import { stubMatchMedia } from "@/lib/test/match-media-mock";

type MockEnv = {
  NEXT_PUBLIC_ANIVIEW_PUBLISHER_ID?: string;
  NEXT_PUBLIC_ANIVIEW_CHANNEL_ID?: string;
};

const { mockEnv } = vi.hoisted((): { mockEnv: MockEnv } => ({ mockEnv: {} }));
vi.mock("@/env", () => ({ env: mockEnv }));

import { getConfiguration, isAniviewConfigured } from "./aniview-config";

beforeEach(() => {
  mockEnv.NEXT_PUBLIC_ANIVIEW_PUBLISHER_ID = "pub-1";
  mockEnv.NEXT_PUBLIC_ANIVIEW_CHANNEL_ID = "chan-1";
  stubMatchMedia(1280);
});

describe("getConfiguration", () => {
  it("injects the publisher and channel ids from env", () => {
    const config = getConfiguration({
      variant: "hero",
      orientation: "horizontal",
      videoUrl: "https://aniview.com/video/abc",
      position: "aniview-1",
    });

    expect(config.adConfig?.publisherId).toBe("pub-1");
    expect(config.adConfig?.channelId).toBe("chan-1");
  });

  it("keeps an adConfig for hero vertical videos", () => {
    const config = getConfiguration({
      variant: "hero",
      orientation: "vertical",
      videoUrl: "https://aniview.com/video/abc",
      position: "aniview-1",
    });

    expect(config.adConfig?.publisherId).toBe("pub-1");
    expect(config.adConfig?.channelId).toBe("chan-1");
  });

  it("keeps an adConfig for inline videos regardless of orientation", () => {
    const vertical = getConfiguration({
      variant: "inline",
      orientation: "vertical",
      videoUrl: "https://aniview.com/video/abc",
      position: "aniview-1",
    });
    const horizontal = getConfiguration({
      variant: "inline",
      orientation: "horizontal",
      videoUrl: "https://aniview.com/video/abc",
      position: "aniview-1",
    });

    expect(vertical.adConfig?.publisherId).toBe("pub-1");
    expect(horizontal.adConfig?.publisherId).toBe("pub-1");
  });

  it("reveals full-control player chrome on hover instead of pinning it", () => {
    const hero = getConfiguration({
      variant: "hero",
      orientation: "horizontal",
      videoUrl: "https://aniview.com/video/abc",
      position: "aniview-1",
    });
    const inline = getConfiguration({
      variant: "inline",
      orientation: "horizontal",
      videoUrl: "https://aniview.com/video/abc",
      position: "aniview-1",
    });

    expect(hero.hideGuiOnMouseout).toBe(true);
    expect(inline.hideGuiOnMouseout).toBe(true);
  });

  it("omits the adConfig for video cards", () => {
    const config = getConfiguration({
      variant: "card",
      orientation: "vertical",
      videoUrl: "https://aniview.com/video/abc",
      position: "aniview-1",
    });

    expect(config.adConfig).toBeUndefined();
  });

  it("hides all player chrome for video cards", () => {
    const config = getConfiguration({
      variant: "card",
      orientation: "vertical",
      videoUrl: "https://aniview.com/video/abc",
      position: "aniview-1",
    });

    expect(config.showPauseButton).toBe(false);
    expect(config.showVolumeControl).toBe(false);
    expect(config.showFullScreen).toBe(false);
    expect(config.actionBar).toEqual({ enable: false });
  });

  it("sets the playlist and target div", () => {
    const config = getConfiguration({
      variant: "hero",
      orientation: "horizontal",
      videoUrl: "https://aniview.com/video/abc",
      position: "aniview-1",
    });

    expect(config.content.contents).toEqual([
      { url: "https://aniview.com/video/abc" },
    ]);
    expect(config.position).toBe("aniview-1");
  });

  it("selects the vertical config when orientation is vertical", () => {
    const config = getConfiguration({
      variant: "hero",
      orientation: "vertical",
      videoUrl: "https://aniview.com/video/abc",
      position: "aniview-1",
    });

    expect(config.actionBar).toEqual({ enable: true });
  });

  it("forces immediate muted autoplay when autoPlay is set", () => {
    const config = getConfiguration({
      variant: "hero",
      orientation: "vertical",
      videoUrl: "https://aniview.com/video/abc",
      position: "aniview-1",
      autoPlay: true,
    });

    expect(config.autoPlay).toBe(true);
    expect(config.playOnView).toBe(false);
    expect(config.startVolume).toBe(0);
  });

  it("leaves the template autoplay untouched when autoPlay is not set", () => {
    const config = getConfiguration({
      variant: "hero",
      orientation: "vertical",
      videoUrl: "https://aniview.com/video/abc",
      position: "aniview-1",
    });

    expect(config.autoPlay).toBe(false);
  });

  it("uses the desktop config above the mobile breakpoint", () => {
    stubMatchMedia(1280);
    const config = getConfiguration({
      variant: "hero",
      orientation: "horizontal",
      videoUrl: "https://aniview.com/video/abc",
      position: "aniview-1",
    });

    expect(config.showBigPlay).toBe(true);
  });

  it("uses the mobile config at the mobile breakpoint", () => {
    stubMatchMedia(375);
    const config = getConfiguration({
      variant: "hero",
      orientation: "horizontal",
      videoUrl: "https://aniview.com/video/abc",
      position: "aniview-1",
    });

    expect(config.showBigPlay).toBeUndefined();
  });
});

describe("isAniviewConfigured", () => {
  it("is true when both ids are set", () => {
    expect(isAniviewConfigured()).toBe(true);
  });

  it("is false when the channel id is missing", () => {
    mockEnv.NEXT_PUBLIC_ANIVIEW_CHANNEL_ID = undefined;
    expect(isAniviewConfigured()).toBe(false);
  });
});
