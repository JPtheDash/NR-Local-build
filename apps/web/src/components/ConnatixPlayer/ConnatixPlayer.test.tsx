import { describe, expect, it, vi } from "vitest";

import { render, screen } from "@/lib/test/test-utils";
import { clerkMockState } from "@/lib/test/clerk-mock";

vi.mock("@/env", () => ({
  env: {
    NEXT_PUBLIC_CONNATIX_CUSTOMER_ID: "cid-1",
    NEXT_PUBLIC_CONNATIX_HORIZONTAL_PLAYER_ID: "pid-horizontal",
    NEXT_PUBLIC_CONNATIX_VERTICAL_PLAYER_ID: "pid-vertical",
    NEXT_PUBLIC_CONNATIX_SIGNED_IN_HORIZONTAL_PLAYER_ID:
      "pid-signed-in-horizontal",
    NEXT_PUBLIC_CONNATIX_SIGNED_IN_VERTICAL_PLAYER_ID: "pid-signed-in-vertical",
  },
}));

import { ConnatixPlayer } from "./ConnatixPlayer";

type ConnatixCall = Readonly<{ playerId: string; mediaId?: string }>;

type RenderCall = {
  renderId: string;
  onReady: (
    error: unknown,
    player: { destroy: () => void } | undefined,
  ) => void;
};

// Pre-load a fake SDK so bootstrap is skipped and render calls are observable.
const mockLoadedSdk = () => {
  const commands: (() => void)[] = [];
  const calls: ConnatixCall[] = [];
  const renders: RenderCall[] = [];
  const api = (config: ConnatixCall) => {
    calls.push(config);
    return {
      render: (renderId: string, onReady: RenderCall["onReady"]) => {
        renders.push({ renderId, onReady });
      },
    };
  };
  window.cnx = Object.assign(api, { cmd: commands });
  return { calls, commands, renders };
};

const flushQueue = (commands: (() => void)[]) => {
  const pending = [...commands];
  commands.length = 0;
  pending.forEach((command) => command());
};

describe("ConnatixPlayer", () => {
  it("renders the placeholder and labels it for accessibility", () => {
    render(<ConnatixPlayer mediaId="media-1" title="National Review video" />);

    expect(screen.getByTestId("connatix-wrapper")).toBeInTheDocument();
    expect(
      screen.getByText("National Review video", { selector: "figcaption" }),
    ).toBeInTheDocument();

    delete window.cnx;
  });

  it("uses the horizontal player for signed-out readers", () => {
    const { calls, commands, renders } = mockLoadedSdk();

    render(<ConnatixPlayer mediaId="media-1" title="National Review video" />);
    flushQueue(commands);

    expect(calls).toEqual([{ playerId: "pid-horizontal", mediaId: "media-1" }]);
    // The SDK looks this id up to place the player, so it must be the
    // placeholder's.
    const placeholderId = screen
      .getByTestId("connatix-wrapper")
      .querySelector("script")?.id;
    expect(placeholderId).toBeTruthy();
    expect(renders[0].renderId).toBe(placeholderId);

    delete window.cnx;
  });

  it("uses the signed-in horizontal player for signed-in readers", () => {
    clerkMockState.isSignedIn = true;
    const { calls, commands } = mockLoadedSdk();

    render(<ConnatixPlayer mediaId="media-1" title="National Review video" />);
    flushQueue(commands);

    expect(calls).toEqual([
      { playerId: "pid-signed-in-horizontal", mediaId: "media-1" },
    ]);

    delete window.cnx;
  });

  it("uses the vertical player for signed-out portrait videos", () => {
    const { calls, commands } = mockLoadedSdk();

    render(
      <ConnatixPlayer
        mediaId="media-1"
        orientation="vertical"
        title="National Review video"
      />,
    );
    flushQueue(commands);

    expect(calls).toEqual([{ playerId: "pid-vertical", mediaId: "media-1" }]);

    delete window.cnx;
  });

  it("uses the signed-in vertical player for signed-in portrait videos", () => {
    clerkMockState.isSignedIn = true;
    const { calls, commands } = mockLoadedSdk();

    render(
      <ConnatixPlayer
        mediaId="media-1"
        orientation="vertical"
        title="National Review video"
      />,
    );
    flushQueue(commands);

    expect(calls).toEqual([
      { playerId: "pid-signed-in-vertical", mediaId: "media-1" },
    ]);

    delete window.cnx;
  });

  it("waits for Clerk before mounting the player", () => {
    clerkMockState.isLoaded = false;
    const { calls, commands } = mockLoadedSdk();

    render(<ConnatixPlayer mediaId="media-1" title="National Review video" />);
    flushQueue(commands);

    expect(calls).toEqual([]);

    delete window.cnx;
  });

  it("pings session init for every player rather than once per page", () => {
    // The ping is an image beacon, so its URL is only observable through the
    // src setter.
    const pings = vi.spyOn(window.HTMLImageElement.prototype, "src", "set");
    mockLoadedSdk();

    render(<ConnatixPlayer mediaId="media-1" title="First video" />);
    render(
      <ConnatixPlayer
        mediaId="media-2"
        orientation="vertical"
        title="Second video"
      />,
    );

    expect(pings.mock.calls).toEqual([
      ["https://capi.connatix.com/tr/si?token=pid-horizontal&cid=cid-1"],
      ["https://capi.connatix.com/tr/si?token=pid-vertical&cid=cid-1"],
    ]);

    pings.mockRestore();
    delete window.cnx;
  });

  it("destroys the player when the embed unmounts", () => {
    const { commands, renders } = mockLoadedSdk();
    const destroy = vi.fn();

    const view = render(
      <ConnatixPlayer mediaId="media-1" title="National Review video" />,
    );
    flushQueue(commands);
    renders[0].onReady(undefined, { destroy });
    view.unmount();

    expect(destroy).toHaveBeenCalledTimes(1);

    delete window.cnx;
  });

  it("destroys a player that only arrives after the embed unmounts", () => {
    const { commands, renders } = mockLoadedSdk();
    const destroy = vi.fn();

    const view = render(
      <ConnatixPlayer mediaId="media-1" title="National Review video" />,
    );
    flushQueue(commands);
    view.unmount();
    renders[0].onReady(undefined, { destroy });

    expect(destroy).toHaveBeenCalledTimes(1);

    delete window.cnx;
  });

  it("skips a queued render when the embed unmounts before the SDK loads", () => {
    const { calls, commands } = mockLoadedSdk();

    const view = render(
      <ConnatixPlayer mediaId="media-1" title="National Review video" />,
    );
    view.unmount();
    flushQueue(commands);

    expect(calls).toEqual([]);

    delete window.cnx;
  });

  it("swaps the player when the video changes", () => {
    const { calls, commands, renders } = mockLoadedSdk();
    const destroy = vi.fn();

    const view = render(
      <ConnatixPlayer mediaId="media-1" title="National Review video" />,
    );
    flushQueue(commands);
    renders[0].onReady(undefined, { destroy });

    view.rerender(
      <ConnatixPlayer mediaId="media-2" title="National Review video" />,
    );
    flushQueue(commands);

    expect(destroy).toHaveBeenCalledTimes(1);
    expect(calls).toEqual([
      { playerId: "pid-horizontal", mediaId: "media-1" },
      { playerId: "pid-horizontal", mediaId: "media-2" },
    ]);

    delete window.cnx;
  });
});
