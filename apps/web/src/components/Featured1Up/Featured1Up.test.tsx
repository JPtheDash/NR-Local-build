import { render, screen, within } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { Featured1Up } from "@/components/Featured1Up/Featured1Up";
import {
  mockFeatured1UpAvatar,
  mockFeatured1UpEyebrow,
  mockFeatured1UpImage,
  mockFeatured1UpPackage,
  mockFeatured1UpTitle,
  mockRelatedStories,
} from "@/components/Featured1Up/Featured1Up.mocks";

const defaultProps = {
  ...mockFeatured1UpPackage,
  topSpacing: false,
};

describe("Featured1Up", () => {
  it("renders within grid-standard with primary background", () => {
    render(<Featured1Up {...defaultProps} />);

    expect(screen.getByTestId("featured-1-up")).toHaveClass(
      "grid-standard",
      "bg-bg-base-primary",
    );
  });

  it("renders eyebrow and featured title", () => {
    render(<Featured1Up {...defaultProps} />);

    expect(screen.getAllByText(mockFeatured1UpEyebrow).length).toBeGreaterThan(
      0,
    );
    expect(
      screen.getAllByRole("heading", { level: 2, name: mockFeatured1UpTitle })
        .length,
    ).toBeGreaterThan(0);
  });

  it("uses Figma eyebrow typography token with WCAG-passing contrast", () => {
    render(<Featured1Up {...defaultProps} />);

    const eyebrow = screen.getAllByText(mockFeatured1UpEyebrow)[0];

    expect(eyebrow).toHaveClass(
      "eyebrow-sm-medium",
      "text-text-eyebrow-darker",
    );
  });

  it("renders desktop display title and mobile heading title", () => {
    render(<Featured1Up {...defaultProps} />);

    const headings = screen.getAllByRole("heading", {
      level: 2,
      name: mockFeatured1UpTitle,
    });

    expect(
      headings.some((heading) =>
        heading.classList.contains("display-sm-regular"),
      ),
    ).toBe(true);
    expect(
      headings.some((heading) =>
        heading.classList.contains("heading-lg-regular"),
      ),
    ).toBe(true);
  });

  it("renders featured images in desktop and mobile layouts", () => {
    render(<Featured1Up {...defaultProps} />);

    const featuredLinks = screen
      .getAllByRole("link")
      .filter((link) => link.getAttribute("href") === "/articles/featured");
    const desktopLinks = featuredLinks.filter((link) =>
      link.className.includes("lg:flex"),
    );
    const mobileLinks = featuredLinks.filter((link) =>
      link.className.includes("lg:hidden"),
    );

    expect(desktopLinks).toHaveLength(1);
    expect(mobileLinks).toHaveLength(1);
    expect(
      within(desktopLinks[0]).getByRole("img", {
        name: mockFeatured1UpImage.alt,
      }),
    ).toBeInTheDocument();
    expect(
      within(mobileLinks[0]).getByRole("img", {
        name: mockFeatured1UpImage.alt,
      }),
    ).toBeInTheDocument();
  });

  it("does not apply a border on the featured hero image", () => {
    render(<Featured1Up {...defaultProps} />);

    const featuredLinks = screen
      .getAllByRole("link")
      .filter((link) => link.getAttribute("href") === "/articles/featured");
    const desktopLinks = featuredLinks.filter((link) =>
      link.className.includes("lg:flex"),
    );

    expect(desktopLinks).toHaveLength(1);
    const desktopImage = within(desktopLinks[0]).getByRole("img", {
      name: mockFeatured1UpImage.alt,
    });

    expect(desktopImage.parentElement).not.toHaveClass(
      "border-(length:--spacing-4)",
      "border-border-base-secondary",
    );
  });

  it("renders written and narrated byline when featured has audio duration", () => {
    render(<Featured1Up {...defaultProps} />);

    expect(screen.getAllByText("Written & Narrated by").length).toBeGreaterThan(
      0,
    );
    expect(screen.getAllByText("First Last Name").length).toBeGreaterThan(0);
  });

  it("renders by byline for video variant", () => {
    render(
      <Featured1Up
        {...defaultProps}
        featured={{ ...defaultProps.featured, variant: "video" }}
      />,
    );

    expect(screen.getAllByText("by").length).toBeGreaterThan(0);
    expect(screen.queryByText("Written & Narrated by")).not.toBeInTheDocument();
  });

  it("renders author avatar between the headline and byline when avatar is provided", () => {
    render(<Featured1Up {...defaultProps} />);

    expect(
      screen.getAllByRole("img", { name: mockFeatured1UpAvatar.alt }).length,
    ).toBeGreaterThan(0);
  });

  it("does not render an avatar when avatar prop is omitted", () => {
    const propsWithoutAvatar = {
      ...defaultProps,
      featured: { ...defaultProps.featured, avatar: undefined },
    };
    render(<Featured1Up {...propsWithoutAvatar} />);

    expect(
      screen.queryAllByRole("img", { name: mockFeatured1UpAvatar.alt }),
    ).toHaveLength(0);
  });

  it("shows audio media badge when featured has videoDuration without video variant", () => {
    render(<Featured1Up {...defaultProps} />);

    expect(screen.getAllByText("1:23").length).toBeGreaterThan(0);
  });

  it("links the featured story as a single interactive surface with focus styles", () => {
    render(<Featured1Up {...defaultProps} />);

    const links = screen
      .getAllByRole("link")
      .filter((link) => link.getAttribute("href") === "/articles/featured");

    expect(links.length).toBeGreaterThanOrEqual(2);
    for (const link of links) {
      expect(link).toHaveClass(
        "group/card-link",
        "focus-visible:outline-2",
        "focus-visible:outline-offset-2",
      );
    }
  });

  it("renders related stories with section header and linked cards", () => {
    render(<Featured1Up {...defaultProps} />);

    const relatedSection = screen.getByLabelText("Related Stories");

    expect(
      screen.getByRole("heading", { level: 3, name: "Related Stories" }),
    ).toBeInTheDocument();
    expect(
      screen
        .getAllByRole("link")
        .filter(
          (link) =>
            link.getAttribute("href") === mockRelatedStories[0].link?.href,
        ).length,
    ).toBeGreaterThan(0);
    expect(
      within(relatedSection).getAllByRole("presentation").length,
    ).toBeGreaterThan(0);
  });

  it("renders related stories in bordered desktop row layout", () => {
    render(<Featured1Up {...defaultProps} />);

    const relatedSection = screen.getByLabelText("Related Stories");

    const cardRow = relatedSection.lastElementChild;

    expect(relatedSection).toHaveClass("gap-4", "pt-8", "lg:gap-5", "lg:pt-14");
    expect(cardRow).toHaveClass(
      "lg:border-y",
      "lg:border-border-separator-default",
      "lg:gap-10",
      "lg:py-8",
    );
  });

  it("renders top and bottom spacers when topSpacing is enabled", () => {
    render(
      <Featured1Up {...defaultProps} data-testid="featured-1-up" topSpacing />,
    );

    const packageSection = screen.getByTestId("featured-1-up");
    const spacers = packageSection.querySelectorAll(".h-16, .h-20");

    expect(spacers.length).toBeGreaterThanOrEqual(2);
  });

  it("has correct displayName", () => {
    expect(Featured1Up.displayName).toBe("Featured1Up");
  });
});
