import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { SimplecastPodcastPlayerDisplay } from "./SimplecastPodcastPlayerDisplay";

describe("SimplecastPodcastPlayerDisplay", () => {
  it("renders the episode in an iframe with a download button", () => {
    render(
      <SimplecastPodcastPlayerDisplay
        simplecastEpisodeId="abcd1234-ab12-ab12-ab12-abcdef123456"
        simplecastMp3Url="https://media.simplecast.com/episode.mp3"
        title="Podcast episode player"
        downloadLabel="Download MP3"
        downloadErrorMessage="Couldn't download the episode."
      />,
    );

    expect(screen.getByTitle("Podcast episode player")).toHaveAttribute(
      "src",
      "https://player.simplecast.com/abcd1234-ab12-ab12-ab12-abcdef123456?dark=false",
    );
    expect(
      screen.getByRole("button", { name: "Download MP3" }),
    ).toBeInTheDocument();
  });
});
