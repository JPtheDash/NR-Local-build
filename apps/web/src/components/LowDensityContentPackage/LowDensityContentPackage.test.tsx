import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LowDensityContentPackage } from "@/components/LowDensityContentPackage/LowDensityContentPackage";
import {
  createAuthorItems,
  createMagazineItems,
  createMediaItems,
  mixedLengthMagazineItems,
  mockAuthors,
  mockCardTitle,
  mockVideoTitle,
} from "@/components/LowDensityContentPackage/LowDensityContentPackage.mocks";
import { createMockEmblaApi } from "@/lib/test/embla-carousel-mock";
import { render, screen, within } from "@/lib/test/test-utils";

const fourMediaItems = createMediaItems(4, "media");
const fiveMediaItems = createMediaItems(5, "carousel-five");
const sixMediaItems = createMediaItems(6, "carousel");

let mockEmblaApi = createMockEmblaApi({ slideCount: sixMediaItems.length });

vi.mock("embla-carousel-react", () => ({
  default: vi.fn(() => [vi.fn(), mockEmblaApi]),
}));

describe("LowDensityContentPackage", () => {
  beforeEach(() => {
    mockEmblaApi = createMockEmblaApi({ slideCount: sixMediaItems.length });
    vi.clearAllMocks();
  });

  it("renders the package header label", () => {
    render(
      <LowDensityContentPackage
        items={fourMediaItems}
        label="watch now"
        topSpacing={false}
      />,
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "watch now" }),
    ).toBeInTheDocument();
  });

  it("links the section to the package header with aria-labelledby", () => {
    render(
      <LowDensityContentPackage
        data-testid="low-density-package"
        items={fourMediaItems}
        label="watch now"
        topSpacing={false}
      />,
    );

    const section = screen.getByTestId("low-density-package");
    const heading = screen.getByRole("heading", {
      level: 2,
      name: "watch now",
    });

    expect(section).toHaveAttribute("aria-labelledby", heading.id);
  });

  it("renders card titles for media items", () => {
    render(
      <LowDensityContentPackage
        items={fourMediaItems}
        label="watch now"
        topSpacing={false}
      />,
    );

    expect(screen.getAllByText(mockVideoTitle).length).toBeGreaterThan(0);
  });

  it("renders card lists as semantic lists", () => {
    render(
      <LowDensityContentPackage
        items={fourMediaItems}
        label="watch now"
        topSpacing={false}
      />,
    );

    expect(screen.getByRole("list")).toBeInTheDocument();
  });

  it("does not render carousel controls when four items are present", () => {
    render(
      <LowDensityContentPackage
        items={fourMediaItems}
        label="watch now"
        topSpacing={false}
      />,
    );

    expect(
      screen.queryByRole("button", { name: "previous slide" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "next slide" }),
    ).not.toBeInTheDocument();
  });

  it("renders carousel controls when five or more items are present", () => {
    render(
      <LowDensityContentPackage
        items={sixMediaItems}
        label="watch now"
        topSpacing={false}
      />,
    );

    expect(
      screen.getByRole("button", { name: "previous slide" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "next slide" }),
    ).toBeInTheDocument();
    expect(screen.getByText("1 of 6")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "previous slide" })).toHaveClass(
      "p-3.5",
    );
  });

  it("renders carousel controls when exactly five items are present", () => {
    mockEmblaApi = createMockEmblaApi({ slideCount: fiveMediaItems.length });

    render(
      <LowDensityContentPackage
        items={fiveMediaItems}
        label="watch now"
        topSpacing={false}
      />,
    );

    expect(
      screen.getByRole("button", { name: "previous slide" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "next slide" }),
    ).toBeInTheDocument();
    expect(screen.getByText("1 of 5")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(10);
  });

  it("announces slide changes when carousel controls are activated", async () => {
    const user = userEvent.setup();

    render(
      <LowDensityContentPackage
        items={sixMediaItems}
        label="watch now"
        topSpacing={false}
      />,
    );

    const next = screen.getByRole("button", { name: "next slide" });
    await user.click(next);

    expect(screen.getByText("2 of 6")).toBeInTheDocument();
    expect(next).toHaveFocus();
  });

  it("announces slide changes when the previous control is activated", async () => {
    const user = userEvent.setup();

    render(
      <LowDensityContentPackage
        items={sixMediaItems}
        label="watch now"
        topSpacing={false}
      />,
    );

    const next = screen.getByRole("button", { name: "next slide" });
    const previous = screen.getByRole("button", { name: "previous slide" });

    await user.click(next);
    expect(screen.getByText("2 of 6")).toBeInTheDocument();

    await user.click(previous);
    expect(screen.getByText("1 of 6")).toBeInTheDocument();
    expect(previous).toHaveFocus();
  });

  it("keeps carousel controls enabled and loops from the last slide", async () => {
    const user = userEvent.setup();

    render(
      <LowDensityContentPackage
        items={sixMediaItems}
        label="watch now"
        topSpacing={false}
      />,
    );

    const next = screen.getByRole("button", { name: "next slide" });

    await user.click(next); // slide 2
    await user.click(next); // slide 3
    await user.click(next); // slide 4
    await user.click(next); // slide 5
    await user.click(next); // slide 6
    await user.click(next); // loops back to slide 1

    expect(screen.getByText("1 of 6")).toBeInTheDocument();
    expect(next).toBeEnabled();
    expect(next).toHaveFocus();
  });

  it("loops from the last slide when exactly five items are present", async () => {
    const user = userEvent.setup();
    mockEmblaApi = createMockEmblaApi({
      loop: true,
      slideCount: fiveMediaItems.length * 2,
    });

    render(
      <LowDensityContentPackage
        items={fiveMediaItems}
        label="watch now"
        topSpacing={false}
      />,
    );

    const next = screen.getByRole("button", { name: "next slide" });

    await user.click(next); // slide 2
    await user.click(next); // slide 3
    await user.click(next); // slide 4
    await user.click(next); // slide 5
    await user.click(next); // loops back to slide 1

    expect(screen.getByText("1 of 5")).toBeInTheDocument();
    expect(next).toBeEnabled();
  });

  it("places carousel controls before the viewport in dom order", () => {
    render(
      <LowDensityContentPackage
        items={sixMediaItems}
        label="watch now"
        topSpacing={false}
      />,
    );

    const carousel = screen.getByRole("region", { name: "watch now carousel" });
    const previous = within(carousel).getByRole("button", {
      name: "previous slide",
    });
    const next = within(carousel).getByRole("button", { name: "next slide" });
    const list = within(carousel).getByRole("list");
    // eslint-disable-next-line testing-library/no-node-access -- the viewport wraps the slide list and is intentionally excluded from the a11y tree
    const viewport = list.parentElement as HTMLElement;

    expect(
      previous.compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      next.compareDocumentPosition(viewport) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("renders carousel card lists as semantic lists", () => {
    render(
      <LowDensityContentPackage
        items={sixMediaItems}
        label="watch now"
        topSpacing={false}
      />,
    );

    expect(screen.getByRole("list")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(sixMediaItems.length);
  });

  it("renders four static list items when four items are present", () => {
    render(
      <LowDensityContentPackage
        items={fourMediaItems}
        label="watch now"
        topSpacing={false}
      />,
    );

    expect(screen.getByRole("list")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(fourMediaItems.length);
  });

  it("exposes a translated carousel region label", () => {
    render(
      <LowDensityContentPackage
        items={sixMediaItems}
        label="watch now"
        topSpacing={false}
      />,
    );

    expect(
      screen.getByRole("region", { name: "watch now carousel" }),
    ).toBeInTheDocument();
  });

  it("marks the active carousel slide with aria-current", async () => {
    const user = userEvent.setup();

    render(
      <LowDensityContentPackage
        items={sixMediaItems}
        label="watch now"
        topSpacing={false}
      />,
    );

    const slides = screen.getAllByRole("listitem");
    expect(slides[0]).toHaveAttribute("aria-current", "true");
    expect(slides[1]).not.toHaveAttribute("aria-current");

    await user.click(screen.getByRole("button", { name: "next slide" }));

    expect(slides[0]).not.toHaveAttribute("aria-current");
    expect(slides[1]).toHaveAttribute("aria-current", "true");
  });

  it("relays arrow keys bubbled from focused slide content", async () => {
    const user = userEvent.setup();

    render(
      <LowDensityContentPackage
        items={sixMediaItems}
        label="watch now"
        topSpacing={false}
      />,
    );

    const region = screen.getByRole("region", { name: "watch now carousel" });
    // The viewport is not a tab stop, so arrow keys reach it only by bubbling
    // from focused slide content (the nav buttons live outside the slide list).
    const slideControl = within(within(region).getByRole("list")).getAllByRole(
      "button",
    )[0];
    slideControl.focus();
    expect(slideControl).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByText("2 of 6")).toBeInTheDocument();

    await user.keyboard("{ArrowLeft}");
    expect(screen.getByText("1 of 6")).toBeInTheDocument();
  });

  it("applies mobile track bleed classes to static and carousel layouts", () => {
    const { unmount } = render(
      <LowDensityContentPackage
        items={fourMediaItems}
        label="watch now"
        topSpacing={false}
      />,
    );

    expect(screen.getByRole("list")).toHaveClass(
      "max-md:-me-(--grid-margin)",
      "max-md:pe-(--grid-margin)",
    );

    unmount();

    render(
      <LowDensityContentPackage
        items={sixMediaItems}
        label="watch now"
        topSpacing={false}
      />,
    );

    const carouselRegion = screen.getByRole("region", {
      name: "watch now carousel",
    });
    const carouselList = within(carouselRegion).getByRole("list");
    // eslint-disable-next-line testing-library/no-node-access -- the viewport wraps the slide list and is intentionally excluded from the a11y tree
    const carouselViewport = carouselList.parentElement as HTMLElement;
    expect(carouselViewport).toHaveClass(
      "max-md:-me-(--grid-margin)",
      "max-md:pe-(--grid-margin)",
    );
  });

  it("renders nothing when no items are provided", () => {
    render(
      <LowDensityContentPackage
        data-testid="low-density-package"
        items={[]}
        label="watch now"
        topSpacing={false}
      />,
    );

    expect(screen.queryByTestId("low-density-package")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "watch now" }),
    ).not.toBeInTheDocument();
  });

  it("renders magazine cards with bylines", () => {
    render(
      <LowDensityContentPackage
        items={createMagazineItems(4, "magazine")}
        label="from the magazine"
        topSpacing={false}
      />,
    );

    expect(screen.getAllByText(mockCardTitle).length).toBeGreaterThan(0);
    expect(screen.getAllByText("by", { exact: true }).length).toBeGreaterThan(
      0,
    );
    expect(screen.getAllByText("First Last Name").length).toBeGreaterThan(0);
  });

  it("aligns static-list magazine card sections through shared subgrid rows", () => {
    render(
      <LowDensityContentPackage
        items={mixedLengthMagazineItems}
        label="trending now"
        topSpacing={false}
      />,
    );

    const roots = screen.getAllByTestId("magazine-card-root");
    // 4 items, each rendered once for the desktop and once for the mobile viewport.
    expect(roots).toHaveLength(8);
    expect(
      roots.filter((root) => root.className.includes("grid-rows-subgrid")),
    ).toHaveLength(8);
    const covers = screen.getAllByTestId("magazine-card-cover");
    expect(
      covers.filter((cover) => cover.className.includes("row-start-2")),
    ).toHaveLength(8);
    // The author-less item renders no byline element; its cover still sits in
    // row 2, so nothing reserves space and nothing is clipped.
    expect(screen.getAllByTestId("magazine-card-byline")).toHaveLength(6);
  });

  it("reserves minimum byline space on carousel magazine cards", () => {
    render(
      <LowDensityContentPackage
        items={createMagazineItems(8, "carousel-magazine")}
        label="from the magazine"
        topSpacing={false}
      />,
    );

    const roots = screen.getAllByTestId("magazine-card-root");
    expect(
      roots.filter((root) => root.className.includes("grid-rows-subgrid")),
    ).toHaveLength(0);
    const bylineRegions = screen.getAllByTestId("magazine-card-byline");
    expect(bylineRegions).toHaveLength(16);
    expect(
      bylineRegions.filter((region) => region.className.includes("min-h-8")),
    ).toHaveLength(16);
  });

  it("renders author cards", () => {
    render(
      <LowDensityContentPackage
        items={createAuthorItems(4, "author")}
        label="featured authors"
        topSpacing={false}
      />,
    );

    expect(screen.getAllByText(mockCardTitle).length).toBeGreaterThan(0);
    expect(screen.getAllByText(mockAuthors[0].name).length).toBeGreaterThan(0);
  });

  it("uses the configured heading level for the section label", () => {
    render(
      <LowDensityContentPackage
        headingAs="h3"
        items={fourMediaItems}
        label="watch now"
        topSpacing={false}
      />,
    );

    expect(
      screen.getByRole("heading", { level: 3, name: "watch now" }),
    ).toBeInTheDocument();
  });

  it("renders as a section element", () => {
    render(
      <LowDensityContentPackage
        data-testid="low-density-package"
        items={fourMediaItems}
        label="watch now"
        topSpacing={false}
      />,
    );

    expect(screen.getByTestId("low-density-package").tagName).toBe("SECTION");
  });

  it("has correct displayName", () => {
    expect(LowDensityContentPackage.displayName).toBe(
      "LowDensityContentPackage",
    );
  });
});
