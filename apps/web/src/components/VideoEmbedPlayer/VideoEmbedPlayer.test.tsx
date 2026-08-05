import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it, vi } from "vitest";

import { VideoEmbedPlayer } from "./VideoEmbedPlayer";

vi.mock("react-player", () => ({
  default: ({ src }: Readonly<{ src: string }>) => (
    <div data-testid="react-player" data-src={src} />
  ),
}));

describe("VideoEmbedPlayer", () => {
  it("passes the src through to the player and labels it for accessibility", () => {
    render(
      <VideoEmbedPlayer
        src="https://www.youtube.com/watch?v=asENbq3s1m8"
        title="Embedded video"
      />,
    );

    expect(screen.getByTestId("react-player")).toHaveAttribute(
      "data-src",
      "https://www.youtube.com/watch?v=asENbq3s1m8",
    );
    expect(
      screen.getByText("Embedded video", { selector: "figcaption" }),
    ).toBeInTheDocument();
  });

  it("defaults to a 16:9 aspect ratio", () => {
    render(
      <VideoEmbedPlayer
        src="https://www.youtube.com/watch?v=asENbq3s1m8"
        title="Embedded video"
      />,
    );

    expect(screen.getByTestId("react-player").parentElement).toHaveClass(
      "aspect-video",
    );
  });

  it("allows overriding the aspect ratio", () => {
    render(
      <VideoEmbedPlayer
        src="https://www.youtube.com/watch?v=asENbq3s1m8"
        title="Embedded video"
        aspectClassName="size-full"
      />,
    );

    expect(screen.getByTestId("react-player").parentElement).toHaveClass(
      "size-full",
    );
  });
});
