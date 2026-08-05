import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ImageGallery } from "@/components/ArticleBody/ImageGallery/ImageGallery";
import { createMockEmblaApi } from "@/lib/test/embla-carousel-mock";
import { render, screen } from "@/lib/test/test-utils";

const galleryImage = (seed: number) => ({
  alt: `Test image ${seed}`,
  sizes: "100vw",
  src: `/images/polling-station.jpg?seed=${seed}`,
  width: 800,
  height: 450,
});

const twoImages = [
  {
    image: galleryImage(1),
    byline: "Jane Photographer",
    caption: "First caption",
  },
  {
    image: galleryImage(2),
    byline: "John Photographer",
    caption: "Second caption",
  },
];

let mockEmblaApi = createMockEmblaApi({ slideCount: twoImages.length });

vi.mock("embla-carousel-react", () => ({
  default: vi.fn(() => [vi.fn(), mockEmblaApi]),
}));

describe("ImageGallery", () => {
  beforeEach(() => {
    mockEmblaApi = createMockEmblaApi({ slideCount: twoImages.length });
    vi.clearAllMocks();
  });

  it("renders nothing when fewer than two images are provided", () => {
    render(<ImageGallery images={[twoImages[0]]} layout="standard" />);

    expect(screen.queryByTestId("image-gallery")).not.toBeInTheDocument();
  });

  it("shows only the active slide's byline on immersive galleries", () => {
    render(<ImageGallery images={twoImages} layout="immersive" />);

    expect(screen.getByText("Jane Photographer")).toBeInTheDocument();
    expect(screen.queryByText("John Photographer")).not.toBeInTheDocument();
  });

  it("shows only the active slide's byline on standard galleries", () => {
    render(<ImageGallery images={twoImages} layout="standard" />);

    expect(screen.getByText("Jane Photographer")).toBeInTheDocument();
    expect(screen.queryByText("John Photographer")).not.toBeInTheDocument();
  });

  it("omits the caption row when no caption is provided", () => {
    render(
      <ImageGallery
        images={[
          { image: galleryImage(1), byline: "Jane Photographer" },
          { image: galleryImage(2), byline: "John Photographer" },
        ]}
        layout="standard"
      />,
    );

    expect(screen.queryByText("First caption")).not.toBeInTheDocument();
    expect(screen.getByText("Jane Photographer")).toBeInTheDocument();
  });

  it("loops from the last slide back to the first", async () => {
    const user = userEvent.setup();

    render(<ImageGallery images={twoImages} layout="immersive" />);

    const next = screen.getByRole("button", { name: "next slide" });

    await user.click(next); // slide 2
    await user.click(next); // loops back to slide 1

    expect(screen.getByText("1 of 2")).toBeInTheDocument();
    expect(next).toBeEnabled();
  });

  it("applies the full-page breakout class for immersive articles", () => {
    render(<ImageGallery images={twoImages} layout="immersive" />);

    expect(screen.getByTestId("image-gallery")).toHaveClass(
      "lg:article-body-breakout-page",
    );
  });

  it("applies no breakout class for standard articles", () => {
    render(<ImageGallery images={twoImages} layout="standard" />);

    expect(screen.getByTestId("image-gallery")).not.toHaveClass(
      "lg:article-body-breakout-page",
    );
  });

  it("hides the inactive slide from assistive technology", () => {
    const { container } = render(
      <ImageGallery images={twoImages} layout="standard" />,
    );

    // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access -- aria-hidden slides are excluded from the AT tree and cannot be queried via accessible roles
    const slides = container.querySelectorAll('[aria-roledescription="slide"]');

    expect(slides[0]).not.toHaveAttribute("aria-hidden");
    expect(slides[1]).toHaveAttribute("aria-hidden", "true");
  });

  it('renders every image as decorative (alt="")', () => {
    const { container } = render(
      <ImageGallery images={twoImages} layout="standard" />,
    );

    // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access -- images have no accessible name (alt=""), so they cannot be queried via getByRole
    const images = container.querySelectorAll("img");

    expect(images).toHaveLength(2);
    expect(images[0]).toHaveAttribute("alt", "");
    expect(images[1]).toHaveAttribute("alt", "");
  });

  it("renders the title as a heading", () => {
    render(
      <ImageGallery
        images={twoImages}
        layout="standard"
        title="NATO Steadfast Dart 26 Exercises"
      />,
    );

    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "NATO Steadfast Dart 26 Exercises",
      }),
    ).toBeInTheDocument();
  });

  it("renders the title at the requested heading level", () => {
    render(
      <ImageGallery
        images={twoImages}
        layout="standard"
        title="NATO Steadfast Dart 26 Exercises"
        headingTag="h2"
      />,
    );

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "NATO Steadfast Dart 26 Exercises",
      }),
    ).toBeInTheDocument();
  });
});
