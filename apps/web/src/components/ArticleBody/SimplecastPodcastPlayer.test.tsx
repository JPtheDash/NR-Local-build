import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { SimplecastPodcastPlayer } from "./SimplecastPodcastPlayer";

describe("SimplecastPodcastPlayer", () => {
  it("renders the Simplecast player iframe for the given episode", async () => {
    render(
      await SimplecastPodcastPlayer({
        simplecastEpisodeId: "abcd1234-ab12-ab12-ab12-abcdef123456",
        simplecastMp3Url: "https://media.simplecast.com/episode.mp3",
      }),
    );

    expect(screen.getByTitle("Podcast episode player")).toHaveAttribute(
      "src",
      "https://player.simplecast.com/abcd1234-ab12-ab12-ab12-abcdef123456?dark=false",
    );
  });

  it("renders a download button for the episode MP3", async () => {
    render(
      await SimplecastPodcastPlayer({
        simplecastEpisodeId: "abcd1234-ab12-ab12-ab12-abcdef123456",
        simplecastMp3Url: "https://media.simplecast.com/episode.mp3",
      }),
    );

    expect(
      screen.getByRole("button", { name: "Download MP3" }),
    ).toBeInTheDocument();
  });
});
