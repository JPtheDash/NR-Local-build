import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  CarouselContent,
  CarouselControls,
  CarouselItem,
} from "@/components/ui/carousel/carousel-components";
import { Carousel } from "@/components/ui/carousel/carousel";
import { useCarouselSlideFocus } from "@/components/ui/carousel/carousel-slide-focus-hook";
import { createMockEmblaApi } from "@/lib/test/embla-carousel-mock";
import { render, screen } from "@/lib/test/test-utils";

const slides = ["Alpha", "Beta", "Gamma"] as const;

let mockEmblaApi = createMockEmblaApi({
  slideCount: slides.length,
  loop: false,
});

vi.mock("embla-carousel-react", () => ({
  default: vi.fn(() => [vi.fn(), mockEmblaApi]),
}));

async function flushSettledFocus() {
  await Promise.resolve();
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      resolve();
    });
  });
}

function getFocusedSlideCard(): Element | null {
  return document.activeElement;
}

function getSlideStatus() {
  return screen.getByText((content, element) => {
    if (element?.tagName !== "P") {
      return false;
    }

    const parts = content.trim().split(" of ");
    return (
      parts.length === 2 &&
      parts.every((part) => part !== "" && Number.isFinite(Number(part)))
    );
  });
}

function ExampleSlide({
  slide,
  slideIndex,
}: Readonly<{ slide: string; slideIndex: number }>) {
  const { slideDescribedBy, slideRef, slideTabIndex } =
    useCarouselSlideFocus(slideIndex);
  const titleHeadingId = `title-${slide.toLowerCase()}`;

  return (
    <article
      ref={slideRef}
      aria-describedby={slideDescribedBy}
      aria-labelledby={slideTabIndex === -1 ? titleHeadingId : undefined}
      tabIndex={slideTabIndex}
    >
      <a href={`#author-${slide.toLowerCase()}`}>Author Name</a>
      <h3 id={titleHeadingId}>
        <a href={`#${slide.toLowerCase()}`}>{slide}</a>
      </h3>
    </article>
  );
}

function ExampleCarousel({
  label = "Test carousel",
}: Readonly<{ label?: string }>) {
  return (
    <Carousel className="w-80" label={label}>
      <CarouselContent>
        {slides.map((slide, index) => (
          <CarouselItem key={slide} hideWhenInactive slideIndex={index}>
            <ExampleSlide slide={slide} slideIndex={index} />
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselControls />
    </Carousel>
  );
}

describe("Carousel", () => {
  beforeEach(() => {
    mockEmblaApi = createMockEmblaApi({
      slideCount: slides.length,
      loop: false,
    });
    vi.clearAllMocks();
  });

  it("renders previous and next controls with slide status", () => {
    render(<ExampleCarousel />);

    expect(
      screen.getByRole("button", { name: "previous slide" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "next slide" }),
    ).toBeInTheDocument();
    expect(screen.getByText("1 of 3")).toBeInTheDocument();
  });

  it("disables the previous control on the first slide", () => {
    render(<ExampleCarousel />);

    expect(
      screen.getByRole("button", { name: "previous slide" }),
    ).toBeDisabled();
    expect(screen.getByRole("button", { name: "next slide" })).toBeEnabled();
  });

  it("disables the next control on the last slide", async () => {
    const user = userEvent.setup();
    render(<ExampleCarousel />);

    const next = screen.getByRole("button", { name: "next slide" });
    await user.click(next);
    await user.click(next);

    expect(screen.getByText("3 of 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "next slide" })).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "previous slide" }),
    ).toBeEnabled();
  });

  it("advances slides when the next control is activated", async () => {
    const user = userEvent.setup();
    render(<ExampleCarousel />);

    await user.click(screen.getByRole("button", { name: "next slide" }));

    expect(screen.getByText("2 of 3")).toBeInTheDocument();
  });

  it("activates controls with Enter and Space when focused", async () => {
    const user = userEvent.setup();
    render(<ExampleCarousel />);

    const next = screen.getByRole("button", { name: "next slide" });
    next.focus();

    await user.keyboard("{Enter}");
    await flushSettledFocus();
    expect(screen.getByText("2 of 3")).toBeInTheDocument();
    expect(getFocusedSlideCard()).toHaveAttribute("aria-labelledby");
    expect(getFocusedSlideCard()?.tagName).toBe("ARTICLE");

    next.focus();
    await user.keyboard(" ");
    await flushSettledFocus();
    expect(screen.getByText("3 of 3")).toBeInTheDocument();
    expect(getFocusedSlideCard()).toHaveAttribute("aria-labelledby");
    expect(getFocusedSlideCard()?.tagName).toBe("ARTICLE");
  });

  it("does not expose the carousel viewport as a tab stop", () => {
    render(<ExampleCarousel />);

    // eslint-disable-next-line testing-library/no-node-access -- the viewport wraps the slide list and is intentionally excluded from the tab order
    const viewport = screen.getByRole("list").parentElement;
    expect(viewport).not.toHaveAttribute("tabindex");
  });

  it("relays arrow keys bubbled from focused slide content", async () => {
    const user = userEvent.setup();
    render(<ExampleCarousel />);

    // The viewport is not a tab stop, so arrow keys reach it only by bubbling
    // from focused slide content.
    const slideLink = screen.getByRole("link", { name: "Alpha" });
    slideLink.focus();
    expect(slideLink).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByText("2 of 3")).toBeInTheDocument();
  });

  it("exposes carousel semantics on the root region", () => {
    render(<ExampleCarousel label="Editorial gallery" />);

    const region = screen.getByRole("region", { name: "Editorial gallery" });
    expect(region).toHaveAttribute("aria-roledescription", "carousel");
  });

  it("renders each slide in the carousel track", () => {
    render(<ExampleCarousel />);

    for (const slide of slides) {
      expect(screen.getByText(slide)).toBeInTheDocument();
    }
  });

  it("does not change slides when the previous control is disabled", async () => {
    const user = userEvent.setup();
    render(<ExampleCarousel />);

    const previous = screen.getByRole("button", { name: "previous slide" });
    await user.click(previous);

    expect(screen.getByText("1 of 3")).toBeInTheDocument();
  });

  it("moves focus to the active slide card when a nav control is activated", async () => {
    const user = userEvent.setup();
    render(<ExampleCarousel />);

    await user.click(screen.getByRole("button", { name: "next slide" }));
    await flushSettledFocus();

    const slideCard = getFocusedSlideCard();
    const status = getSlideStatus();

    expect(slideCard).toHaveAttribute("aria-labelledby");
    expect(slideCard?.tagName).toBe("ARTICLE");
    expect(slideCard).toHaveAttribute("aria-describedby", status.id);
    expect(status).toHaveTextContent("2 of 3");
    expect(status).not.toHaveAttribute("aria-live");
  });

  it("tabs from the active slide card to the byline then the title link", async () => {
    const user = userEvent.setup();
    render(<ExampleCarousel />);

    await user.click(screen.getByRole("button", { name: "next slide" }));
    await flushSettledFocus();

    expect(getFocusedSlideCard()).toHaveAttribute("aria-labelledby");
    expect(getFocusedSlideCard()?.tagName).toBe("ARTICLE");

    await user.tab();
    expect(screen.getByRole("link", { name: "Author Name" })).toHaveFocus();

    await user.tab();
    expect(screen.getByRole("link", { name: "Beta" })).toHaveFocus();
  });

  it("hides inactive slides from assistive technology", async () => {
    const user = userEvent.setup();
    const { container } = render(<ExampleCarousel />);

    // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access -- aria-hidden slides are excluded from the AT tree and cannot be queried via accessible roles
    const slideItems = container.querySelectorAll(
      '[aria-roledescription="slide"]',
    );

    expect(slideItems[0]).not.toHaveAttribute("aria-hidden");
    expect(slideItems[1]).toHaveAttribute("aria-hidden", "true");
    expect(slideItems[2]).toHaveAttribute("aria-hidden", "true");

    await user.click(screen.getByRole("button", { name: "next slide" }));

    expect(slideItems[0]).toHaveAttribute("aria-hidden", "true");
    expect(slideItems[1]).not.toHaveAttribute("aria-hidden");
    expect(slideItems[2]).toHaveAttribute("aria-hidden", "true");
  });
});
