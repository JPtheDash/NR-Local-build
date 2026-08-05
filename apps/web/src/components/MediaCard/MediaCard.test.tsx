import { fireEvent, render, screen, waitFor } from "@/lib/test/test-utils";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { TrackingContext } from "@/components/AnalyticsProvider/tracking-context";
import type { TrackingEvent } from "@/lib/analytics/taxonomy";

import { MediaCard } from "./MediaCard";

const mediaCardProps = {
  belowVideoTitle: "Below-card video title",
  durationLabel: "11:30",
  thumbnail: {
    alt: "Article Image",
    height: 533,
    src: "/media-card-thumbnail.jpg",
    width: 300,
  },
  videoSrc: "/media-card-video.mp4",
  videoTitle: "Primary video title",
};

describe("MediaCard", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders the thumbnail image and media badge before playback starts", () => {
    render(<MediaCard {...mediaCardProps} />);

    expect(screen.getByRole("presentation")).toHaveAttribute("alt", "");
    expect(screen.getByText("11:30")).toBeInTheDocument();
  });

  it("gives the card an accessible name matching the video title, without announcing it as an article", () => {
    render(<MediaCard {...mediaCardProps} initialState="paused" />);

    const region = screen.getByRole("region", { name: "Primary video title" });
    expect(region).toBeInTheDocument();
    expect(region).toHaveAttribute("aria-roledescription", "video");
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
    expect(
      screen.getByLabelText("Primary video title", { selector: "video" }),
    ).toBeInTheDocument();
  });

  it("falls back to a generic accessible name when there is no CMS video title or duration", () => {
    render(
      <MediaCard
        {...mediaCardProps}
        belowVideoTitle={undefined}
        durationLabel={undefined}
        initialState="paused"
        videoTitle={undefined}
      />,
    );

    expect(
      screen.getByRole("region", { name: "Video player" }),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText("Video player", { selector: "video" }),
    ).toBeInTheDocument();
  });

  it("labels the idle card with the video title, leaving the play instruction to the button so VoiceOver doesn't repeat itself", () => {
    render(<MediaCard {...mediaCardProps} />);

    expect(
      screen.getByRole("region", { name: "Primary video title" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Play video: Primary video title" }),
    ).toBeInTheDocument();
  });

  it("announces the duration badge as a spoken duration, not a raw label", () => {
    render(<MediaCard {...mediaCardProps} />);

    const badge = screen.getByLabelText("Video, 11 minutes 30 seconds");
    expect(badge).toBeInTheDocument();
  });

  it("plays the video and shows player controls on card click", async () => {
    const user = userEvent.setup();
    const playSpy = vi
      .spyOn(HTMLMediaElement.prototype, "play")
      .mockResolvedValue();

    render(<MediaCard {...mediaCardProps} />);

    await user.click(screen.getByRole("button", { name: /play video/i }));

    await waitFor(() => {
      expect(playSpy).toHaveBeenCalledOnce();
    });
    expect(
      screen.getByRole("button", { name: "Pause video" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Mute video" }),
    ).toBeInTheDocument();
  });

  it("shows only a click-to-toggle surface, no controls, when hideControls is set", async () => {
    const user = userEvent.setup();
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();

    render(<MediaCard {...mediaCardProps} hideControls />);

    await user.click(screen.getByRole("button", { name: /play video/i }));

    expect(
      screen.getByRole("button", { name: "Play or pause video" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Pause video" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("slider", { name: "Seek video progress" }),
    ).not.toBeInTheDocument();
  });

  it("moves focus to the play/pause control after playback starts", async () => {
    const user = userEvent.setup();
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();

    render(<MediaCard {...mediaCardProps} />);

    await user.click(screen.getByRole("button", { name: /play video/i }));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Pause video" })).toHaveFocus();
    });
  });

  it("toggles between pause and play controls", async () => {
    const user = userEvent.setup();
    const pauseSpy = vi
      .spyOn(HTMLMediaElement.prototype, "pause")
      .mockImplementation(() => {});

    render(<MediaCard {...mediaCardProps} initialState="playing" />);

    await user.click(screen.getByRole("button", { name: "Pause video" }));
    expect(pauseSpy).toHaveBeenCalledOnce();
  });

  it("resumes playback from paused state when clicking play", async () => {
    const user = userEvent.setup();
    const playSpy = vi
      .spyOn(HTMLMediaElement.prototype, "play")
      .mockResolvedValue();

    render(<MediaCard {...mediaCardProps} initialState="paused" />);

    await user.click(screen.getByRole("button", { name: "Play video" }));

    await waitFor(() => {
      expect(playSpy).toHaveBeenCalledOnce();
    });
  });

  it("toggles mute and unmute labels for volume control", async () => {
    const user = userEvent.setup();

    render(<MediaCard {...mediaCardProps} initialState="paused" />);

    const muteButton = screen.getByRole("button", { name: "Mute video" });
    await user.click(muteButton);
    expect(
      screen.getByRole("button", { name: "Unmute video" }),
    ).toBeInTheDocument();
  });

  it("updates buffered progress when the video reports new ranges", () => {
    render(<MediaCard {...mediaCardProps} initialState="paused" />);

    const video = screen.getByLabelText("Primary video title", {
      selector: "video",
    });
    Object.defineProperty(video, "duration", {
      configurable: true,
      value: 100,
    });
    Object.defineProperty(video, "buffered", {
      configurable: true,
      value: {
        end: () => 60,
        length: 1,
        start: () => 0,
      },
    });

    fireEvent.progress(video);

    expect(screen.getByTestId("media-card-buffered")).toHaveStyle({
      width: "60%",
    });
  });

  it("allows keyboard and pointer seeking with the progress slider", () => {
    render(<MediaCard {...mediaCardProps} initialState="paused" />);

    const video = screen.getByLabelText("Primary video title", {
      selector: "video",
    });
    Object.defineProperty(video, "duration", {
      configurable: true,
      value: 120,
    });

    const slider = screen.getByRole("slider", { name: "Seek video progress" });
    fireEvent.loadedMetadata(video);
    fireEvent.change(slider, { target: { value: "40" } });

    expect(slider).toHaveAttribute("max", "120");
    expect(video).toHaveProperty("currentTime", 40);
  });

  it("renders only the below-card title variation when configured", () => {
    render(
      <MediaCard
        {...mediaCardProps}
        titlePlacement="below"
        videoTitle={undefined}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Below-card video title" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Primary video title" }),
    ).not.toBeInTheDocument();
  });

  it("plays the video when clicking the media frame with title below the card", async () => {
    const user = userEvent.setup();
    const playSpy = vi
      .spyOn(HTMLMediaElement.prototype, "play")
      .mockResolvedValue();

    render(
      <MediaCard
        {...mediaCardProps}
        titlePlacement="below"
        videoTitle={undefined}
      />,
    );

    await user.click(
      screen.getByRole("button", {
        name: "Play video: Below-card video title",
      }),
    );

    await waitFor(() => {
      expect(playSpy).toHaveBeenCalledOnce();
    });
  });

  it("renders the below title as a navigation link when titleHref is set", () => {
    render(
      <MediaCard
        {...mediaCardProps}
        titleHref="/podcasts/episode"
        titlePlacement="below"
        videoTitle={undefined}
      />,
    );

    expect(
      screen.getByRole("link", { name: "Below-card video title" }),
    ).toHaveAttribute("href", "/podcasts/episode");
    // Only the frame overlay plays; the title itself is no longer a play button.
    expect(
      screen.getAllByRole("button", {
        name: "Play video: Below-card video title",
      }),
    ).toHaveLength(1);
  });

  it("renders the eyebrow above the below title", () => {
    render(
      <MediaCard
        {...mediaCardProps}
        eyebrow="The McCarthy Report"
        titlePlacement="below"
      />,
    );

    expect(screen.getByText("The McCarthy Report")).toBeInTheDocument();
  });

  it("renders overlaid avatars on the idle frame", () => {
    render(
      <MediaCard
        {...mediaCardProps}
        avatars={[
          { alt: "First Host", src: "/first-host.jpg" },
          { alt: "Second Host", src: "/second-host.jpg" },
        ]}
      />,
    );

    expect(screen.getByAltText("First Host")).toBeInTheDocument();
    expect(screen.getByAltText("Second Host")).toBeInTheDocument();
  });

  it("hides the duration badge with the play-button overlay and renders the frame overlay slot", () => {
    render(
      <MediaCard
        {...mediaCardProps}
        frameOverlaySlot={<span data-testid="frame-overlay">Artwork</span>}
        idleOverlay="play-button"
      />,
    );

    expect(screen.queryByText("11:30")).not.toBeInTheDocument();
    expect(screen.getByTestId("frame-overlay")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Play video: Primary video title" }),
    ).toBeInTheDocument();
  });

  it("plays hosted-platform URLs in an embedded player", async () => {
    const user = userEvent.setup();
    const playSpy = vi
      .spyOn(HTMLMediaElement.prototype, "play")
      .mockResolvedValue();

    render(
      <MediaCard
        {...mediaCardProps}
        videoSrc="https://www.youtube.com/watch?v=BqdeT3WNOSI"
      />,
    );

    await user.click(screen.getByRole("button", { name: /play video/i }));

    const embed = screen.getByTitle("Primary video title");
    expect(embed.tagName).toBe("IFRAME");
    expect(embed).toHaveAttribute(
      "src",
      "https://www.youtube-nocookie.com/embed/BqdeT3WNOSI?autoplay=1&mute=1&playsinline=1&rel=0",
    );
    expect(playSpy).not.toHaveBeenCalled();
    expect(
      screen.queryByRole("button", { name: "Pause video" }),
    ).not.toBeInTheDocument();
  });

  it("keeps the native player for direct media file URLs", async () => {
    const user = userEvent.setup();
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();

    render(<MediaCard {...mediaCardProps} />);

    await user.click(screen.getByRole("button", { name: /play video/i }));

    expect(
      await screen.findByRole("button", { name: "Pause video" }),
    ).toBeInTheDocument();
    expect(screen.queryByTitle("Primary video title")).not.toBeInTheDocument();
  });

  it("mounts the Connatix player for a bare Connatix media id", async () => {
    const user = userEvent.setup();

    render(
      <MediaCard
        {...mediaCardProps}
        videoSrc="43598ddf-390b-4f4d-bc0f-2321ce6f0ad8"
      />,
    );

    await user.click(screen.getByRole("button", { name: /play video/i }));

    expect(screen.getByTestId("connatix-player")).toBeInTheDocument();
    expect(screen.queryByTitle("Primary video title")).not.toBeInTheDocument();
  });

  it("tracks playback start once for native playback", async () => {
    const user = userEvent.setup();
    const track = vi.fn();
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();

    render(
      <TrackingContext value={track}>
        <MediaCard
          {...mediaCardProps}
          articleId="article-1"
          recommId="video-rec"
        />
      </TrackingContext>,
    );

    await user.click(screen.getByRole("button", { name: /play video/i }));

    expect(track).toHaveBeenCalledWith({
      type: "video_playback_started",
      properties: {
        videoSrc: "/media-card-video.mp4",
        videoTitle: "Primary video title",
        articleId: "article-1",
        recommId: "video-rec",
        playbackMode: "native",
      },
    });
    expect(track).toHaveBeenCalledTimes(1);
  });

  it("tracks playback start with embed mode for platform URLs", async () => {
    const user = userEvent.setup();
    const track = vi.fn();

    render(
      <TrackingContext value={track}>
        <MediaCard
          {...mediaCardProps}
          videoSrc="https://www.youtube.com/watch?v=BqdeT3WNOSI"
        />
      </TrackingContext>,
    );

    await user.click(screen.getByRole("button", { name: /play video/i }));

    expect(track).toHaveBeenCalledWith({
      type: "video_playback_started",
      properties: {
        videoSrc: "https://www.youtube.com/watch?v=BqdeT3WNOSI",
        videoTitle: "Primary video title",
        playbackMode: "embed",
      },
    });
  });

  it("tracks each progress watermark once, collapsing skipped ones", () => {
    const track = vi.fn<(event: TrackingEvent) => void>();

    render(
      <TrackingContext value={track}>
        <MediaCard
          {...mediaCardProps}
          articleId="article-1"
          initialState="paused"
          recommId="video-rec"
        />
      </TrackingContext>,
    );

    const video = screen.getByLabelText("Primary video title", {
      selector: "video",
    });
    Object.defineProperty(video, "duration", {
      configurable: true,
      value: 100,
    });
    fireEvent.loadedMetadata(video);

    const seekTo = (value: number) => {
      Object.defineProperty(video, "currentTime", {
        configurable: true,
        value,
      });
      fireEvent.timeUpdate(video);
    };

    seekTo(30);
    seekTo(30.5);
    seekTo(80);

    const progressEvents = track.mock.calls
      .map(([event]) => event)
      .filter((event) => event.type === "video_progress_watermark");

    expect(progressEvents.map((event) => event.properties.progress)).toEqual([
      25, 75,
    ]);
    expect(
      progressEvents.map(({ properties }) => ({
        articleId: properties.articleId,
        recommId: properties.recommId,
      })),
    ).toEqual([
      { articleId: "article-1", recommId: "video-rec" },
      { articleId: "article-1", recommId: "video-rec" },
    ]);
  });

  it("sends the session-max progress with a beacon when the tab hides", () => {
    const track = vi.fn<(event: TrackingEvent) => void>();

    render(
      <TrackingContext value={track}>
        <MediaCard
          {...mediaCardProps}
          articleId="article-1"
          initialState="paused"
          recommId="video-rec"
        />
      </TrackingContext>,
    );

    const video = screen.getByLabelText("Primary video title", {
      selector: "video",
    });
    Object.defineProperty(video, "duration", {
      configurable: true,
      value: 100,
    });
    fireEvent.loadedMetadata(video);
    Object.defineProperty(video, "currentTime", {
      configurable: true,
      value: 60,
    });
    fireEvent.timeUpdate(video);

    fireEvent(document, new Event("visibilitychange"));
    expect(track).not.toHaveBeenCalledWith(
      expect.objectContaining({ type: "video_progress_max" }),
      expect.anything(),
    );

    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: "hidden",
    });
    fireEvent(document, new Event("visibilitychange"));
    fireEvent(document, new Event("visibilitychange"));

    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: "visible",
    });

    const maxEvents = track.mock.calls.filter(
      ([event]) => event.type === "video_progress_max",
    );
    expect(maxEvents).toHaveLength(1);
    expect(maxEvents[0]?.[0]).toEqual({
      type: "video_progress_max",
      properties: {
        videoSrc: "/media-card-video.mp4",
        videoTitle: "Primary video title",
        articleId: "article-1",
        recommId: "video-rec",
        progress: 60,
      },
    });
  });

  it("does not track when rendered without an analytics provider", async () => {
    const user = userEvent.setup();
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();

    render(<MediaCard {...mediaCardProps} />);

    await user.click(screen.getByRole("button", { name: /play video/i }));

    expect(
      await screen.findByRole("button", { name: "Pause video" }),
    ).toBeInTheDocument();
  });

  it("has correct displayName", () => {
    expect(MediaCard.displayName).toBe("MediaCard");
  });
});
