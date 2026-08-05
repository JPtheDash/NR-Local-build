import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { render, screen } from "@/lib/test/test-utils";

import { SlowArticleMedia } from "./SlowArticleMedia";

const image = {
  alt: "A crowd rallies for the webathon",
  sizes: "100vw",
  src: "/images/webathon-crowd.jpg",
  width: 720,
  height: 720,
};

const thumbnail = {
  alt: "Video thumbnail",
  sizes: "100vw",
  src: "/images/video-thumb.jpg",
  width: 720,
  height: 432,
};

describe("SlowArticleMedia", () => {
  it("renders the image as decorative, hidden from assistive technology", () => {
    render(<SlowArticleMedia kind="image" image={image} />);

    const img = screen.getByRole("presentation", { hidden: true });
    expect(img).toHaveAttribute("alt", "");
    // eslint-disable-next-line testing-library/no-node-access
    expect(img.closest('[aria-hidden="true"]')).toBeInTheDocument();
  });

  it("renders the caption when provided", () => {
    render(
      <SlowArticleMedia
        kind="image"
        image={image}
        caption="illustration by Alex Anderson"
      />,
    );

    expect(
      screen.getByText("illustration by Alex Anderson"),
    ).toBeInTheDocument();
  });

  it("omits the caption when not provided", () => {
    render(<SlowArticleMedia kind="image" image={image} />);

    expect(screen.queryByTestId("article-hero-caption")).toBeNull();
  });

  it("shows a play button over the whole frame and mounts no player until clicked", () => {
    render(
      <SlowArticleMedia
        kind="video"
        url="https://www.youtube.com/watch?v=dQw4w9WgXcQ"
        thumbnail={thumbnail}
      />,
    );

    expect(
      screen.getByTestId("slow-article-media-video-frame"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Watch video" }),
    ).toBeInTheDocument();
    expect(screen.queryByTitle("Embedded video")).toBeNull();
  });

  it("mounts the embed player for a video url once clicked", async () => {
    render(
      <SlowArticleMedia
        kind="video"
        url="https://www.youtube.com/watch?v=dQw4w9WgXcQ"
        thumbnail={thumbnail}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Watch video" }));

    expect(screen.getByTitle("Embedded video")).toHaveAttribute(
      "src",
      expect.stringContaining("youtube-nocookie.com/embed/dQw4w9WgXcQ"),
    );
  });

  it("renders a JW Player url in a sandboxed iframe once clicked", async () => {
    render(
      <SlowArticleMedia
        kind="video"
        url="https://cdn.jwplayer.com/players/Oth9yGTW.html"
        thumbnail={thumbnail}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Watch video" }));

    expect(screen.getByTitle("Embedded video")).toHaveAttribute(
      "src",
      "https://cdn.jwplayer.com/players/Oth9yGTW.html",
    );
  });

  it("prefers the Sanity file over the url, playing it natively once clicked", async () => {
    render(
      <SlowArticleMedia
        kind="video"
        url="https://cdn.jwplayer.com/players/Oth9yGTW.html"
        fileUrl="https://cdn.sanity.io/files/p/d/video.mp4"
        thumbnail={thumbnail}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Watch video" }));

    expect(
      screen.getByLabelText("Embedded video", { selector: "video" }),
    ).toBeInTheDocument();
    expect(screen.queryByTitle("Embedded video")).toBeNull();
  });

  it("sizes a horizontal video to fill the width of its frame", () => {
    render(
      <SlowArticleMedia
        kind="video"
        url="https://www.youtube.com/watch?v=dQw4w9WgXcQ"
        orientation="horizontal"
        thumbnail={thumbnail}
      />,
    );

    expect(screen.getByTestId("slow-article-media-video-inner")).toHaveClass(
      "aspect-720/437",
    );
  });

  it("sizes a vertical video to fill the height of its frame at the lg breakpoint", () => {
    render(
      <SlowArticleMedia
        kind="video"
        url="https://www.youtube.com/watch?v=dQw4w9WgXcQ"
        orientation="vertical"
        thumbnail={thumbnail}
      />,
    );

    expect(screen.getByTestId("slow-article-media-video-inner")).toHaveClass(
      "lg:h-full",
    );
  });

  it("renders nothing for the video frame when neither a url nor a file is present", () => {
    render(<SlowArticleMedia kind="video" thumbnail={thumbnail} />);

    expect(
      screen.queryByTestId("slow-article-media-video-frame"),
    ).not.toBeInTheDocument();
  });
});
