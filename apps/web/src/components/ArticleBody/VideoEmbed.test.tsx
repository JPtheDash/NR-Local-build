import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it, vi } from "vitest";

import { VideoEmbed } from "./VideoEmbed";

vi.mock("react-player", () => ({
  default: ({ src }: Readonly<{ src: string }>) => (
    <div data-testid="react-player" data-src={src} />
  ),
}));

const CONNATIX_MP4_URL =
  "https://vid.connatix.com/43598ddf-390b-4f4d-bc0f-2321ce6f0ad8/mmid-85a2770e-aa3a-c7ca-05bb-40461136970a/1080_h264.mp4";

const CONNATIX_MEDIA_ID = "43598ddf-390b-4f4d-bc0f-2321ce6f0ad8";

describe("VideoEmbed", () => {
  it("renders a YouTube URL through the player", async () => {
    render(await VideoEmbed({ url: "https://vimeo.com/76979871" }));

    expect(screen.getByTestId("react-player")).toHaveAttribute(
      "data-src",
      "https://vimeo.com/76979871",
    );
  });

  it("renders a JW Player URL in a sandboxed iframe instead of the player", async () => {
    render(
      await VideoEmbed({
        url: "https://cdn.jwplayer.com/players/Oth9yGTW.html",
      }),
    );

    expect(screen.getByTitle("Embedded video")).toHaveAttribute(
      "src",
      "https://cdn.jwplayer.com/players/Oth9yGTW.html",
    );
    expect(screen.queryByTestId("react-player")).not.toBeInTheDocument();
  });

  it("prefers the Sanity file over the URL when both are present", async () => {
    render(
      await VideoEmbed({
        url: "https://cdn.jwplayer.com/players/Oth9yGTW.html",
        fileUrl: "https://cdn.sanity.io/files/p/d/video.mp4",
      }),
    );

    expect(screen.getByTestId("react-player")).toHaveAttribute(
      "data-src",
      "https://cdn.sanity.io/files/p/d/video.mp4",
    );
  });

  it("plays a Connatix direct-file URL through the native player", async () => {
    render(await VideoEmbed({ url: CONNATIX_MP4_URL }));

    const player = screen.getByTestId("react-player");
    expect(player).toHaveAttribute("data-src", CONNATIX_MP4_URL);
    expect(player.parentElement).toHaveClass("aspect-video");
  });

  it("renders a vertical direct-file video in a portrait frame", async () => {
    render(
      await VideoEmbed({ url: CONNATIX_MP4_URL, orientation: "vertical" }),
    );

    expect(screen.getByTestId("react-player").parentElement).toHaveClass(
      "aspect-9/16",
      "max-w-100",
    );
  });

  it("mounts the Connatix player for a bare Connatix media id", async () => {
    render(await VideoEmbed({ url: CONNATIX_MEDIA_ID }));

    expect(screen.getByTestId("connatix-player")).toBeInTheDocument();
    expect(screen.queryByTestId("react-player")).not.toBeInTheDocument();
  });

  it("renders a vertical Connatix video in a portrait frame", async () => {
    render(
      await VideoEmbed({ url: CONNATIX_MEDIA_ID, orientation: "vertical" }),
    );

    expect(screen.getByTestId("connatix-player").parentElement).toHaveClass(
      "aspect-9/16",
      "max-w-100",
    );
  });

  it("renders nothing when neither a URL nor a file is provided", async () => {
    const { container } = render(await VideoEmbed({}));

    expect(container).toBeEmptyDOMElement();
  });
});
