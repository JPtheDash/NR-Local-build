import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/env", () => ({
  env: { CARBONATIX_AUDIO_TOKEN: "abc123" },
}));

import { CarbonatixAudioEmbed } from "./CarbonatixAudioEmbed";

describe("CarbonatixAudioEmbed", () => {
  it("renders the tts-player container that the Carbonatix script hydrates", () => {
    render(<CarbonatixAudioEmbed />);

    expect(screen.getByTestId("carbonatix-audio-embed")).toBeInTheDocument();
  });

  it("points the shadow root at the Carbonatix article endpoint", () => {
    render(<CarbonatixAudioEmbed />);

    expect(screen.getByTestId("carbonatix-audio-embed")).toHaveAttribute(
      "data-src",
      "https://api.carbonatixaudio.com/article?token=abc123",
    );
  });

  it("shows a pre-player loader image while the widget loads", () => {
    render(<CarbonatixAudioEmbed />);

    expect(screen.getByAltText("Carbonatix Pre-Player Loader")).toHaveAttribute(
      "src",
      "https://gamalpha.com/images/tts-pre-loader.gif",
    );
  });
});
