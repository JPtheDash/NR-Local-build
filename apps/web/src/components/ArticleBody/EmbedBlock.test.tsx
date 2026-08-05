import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { EmbedBlock } from "./EmbedBlock";

const infogramIframe =
  '<iframe title="Food Inflation" src="https://e.infogram.com/abc?src=embed" width="700" height="604"></iframe>';

const spotifyPodcastEmbedUrl =
  "https://creators.spotify.com/pod/profile/luther-abel/embed/episodes/Abigail-and-Malia-March-on-Washington-e3iasgs/a-ack0ui6";

describe("EmbedBlock", () => {
  it("extracts the src from a pasted iframe snippet", async () => {
    render(
      await EmbedBlock({ embed: infogramIframe, title: "Food Inflation" }),
    );

    expect(screen.getByTitle("Food Inflation")).toHaveAttribute(
      "src",
      "https://e.infogram.com/abc?src=embed",
    );
  });

  it("accepts a bare non-provider URL as a direct iframe", async () => {
    render(await EmbedBlock({ embed: "https://e.infogram.com/abc?src=embed" }));

    expect(screen.getByTitle("Embedded content")).toHaveAttribute(
      "src",
      "https://e.infogram.com/abc?src=embed",
    );
  });

  it("resolves a bare oEmbed provider URL through oEmbed", async () => {
    render(await EmbedBlock({ embed: "https://www.youtube.com/watch?v=abc" }));

    expect(screen.getByTestId("oembed-embed")).toHaveAttribute(
      "data-url",
      "https://www.youtube.com/watch?v=abc",
    );
  });

  it("renders a Spotify for Podcasters embed URL as a direct iframe", async () => {
    render(await EmbedBlock({ embed: spotifyPodcastEmbedUrl, height: 102 }));

    const frame = screen.getByTitle("Embedded content");

    expect(frame).toHaveAttribute("src", spotifyPodcastEmbedUrl);
    expect(frame).toHaveStyle({ height: "102px" });
    expect(screen.queryByTestId("oembed-embed")).not.toBeInTheDocument();
  });

  it("still resolves a canonical open.spotify.com URL through oEmbed", async () => {
    render(await EmbedBlock({ embed: "https://open.spotify.com/episode/abc" }));

    expect(screen.getByTestId("oembed-embed")).toHaveAttribute(
      "data-url",
      "https://open.spotify.com/episode/abc",
    );
  });

  it("applies the configured height", async () => {
    render(
      await EmbedBlock({
        embed: "https://e.infogram.com/abc?src=embed",
        height: 604,
      }),
    );

    expect(screen.getByTitle("Embedded content")).toHaveStyle({
      height: "604px",
    });
  });

  it("renders nothing for invalid embed input", async () => {
    const { container } = render(await EmbedBlock({ embed: "not a url" }));

    expect(container).toBeEmptyDOMElement();
  });
});
