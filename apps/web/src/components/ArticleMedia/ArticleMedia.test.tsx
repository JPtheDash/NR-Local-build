import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { ArticleMedia } from "./ArticleMedia";

const image = {
  alt: "The Cost of Fraud magazine cover",
  sizes: "100vw",
  src: "/images/magazine-cover.jpg",
  width: 720,
  height: 432,
};

describe("ArticleMedia", () => {
  it("renders the image as decorative, hidden from assistive technology", () => {
    render(<ArticleMedia kind="image" image={image} />);

    const img = screen.getByRole("presentation", { hidden: true });
    expect(img).toHaveAttribute("alt", "");
    expect(img.closest('[aria-hidden="true"]')).toBeInTheDocument();
  });

  it("renders the caption when provided", () => {
    render(
      <ArticleMedia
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
    render(<ArticleMedia kind="image" image={image} />);

    expect(screen.queryByTestId("article-media-caption")).toBeNull();
  });

  it("renders a play control for horizontal video", () => {
    render(
      <ArticleMedia
        kind="video"
        videoSrc="https://www.youtube.com/watch?v=dQw4w9WgXcQ"
        thumbnail={image}
        videoTitle="The Cost of Fraud"
        orientation="horizontal"
      />,
    );

    expect(
      screen.getByRole("button", { name: "Play video: The Cost of Fraud" }),
    ).toBeInTheDocument();
  });

  it("renders a play control for vertical video", () => {
    render(
      <ArticleMedia
        kind="video"
        videoSrc="https://www.youtube.com/watch?v=dQw4w9WgXcQ"
        thumbnail={image}
        videoTitle="The Cost of Fraud"
        orientation="vertical"
      />,
    );

    expect(
      screen.getByRole("button", { name: "Play video: The Cost of Fraud" }),
    ).toBeInTheDocument();
  });
});
