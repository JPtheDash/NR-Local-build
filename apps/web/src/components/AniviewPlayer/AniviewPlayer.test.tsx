import { describe, expect, it, vi } from "vitest";

import { render, screen } from "@/lib/test/test-utils";

vi.mock("@/env", () => ({
  env: {
    NEXT_PUBLIC_ANIVIEW_PUBLISHER_ID: "pub-1",
    NEXT_PUBLIC_ANIVIEW_CHANNEL_ID: "chan-1",
  },
}));

vi.mock("next/script", () => ({
  default: ({ src }: Readonly<{ src: string }>) => (
    <script data-testid="aniview-script" data-src={src} />
  ),
}));

import { AniviewPlayer } from "./AniviewPlayer";

describe("AniviewPlayer", () => {
  it("renders the player wrapper and labels it for accessibility", () => {
    render(
      <AniviewPlayer
        url="https://aniview.com/video/abc"
        variant="hero"
        title="National Review video"
      />,
    );

    expect(screen.getByTestId("aniview-wrapper")).toBeInTheDocument();
    expect(
      screen.getByText("National Review video", { selector: "figcaption" }),
    ).toBeInTheDocument();
  });

  it("loads the Aniview SDK when configured", () => {
    render(
      <AniviewPlayer
        url="https://aniview.com/video/abc"
        variant="hero"
        title="National Review video"
      />,
    );

    expect(screen.getByTestId("aniview-script")).toHaveAttribute(
      "data-src",
      "https://player.avplayer.com/script/2/v/avcplayer.js",
    );
  });
});
