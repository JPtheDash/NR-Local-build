import { render, screen, within } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { StandardCardPackage } from "@/components/StandardCardPackage/StandardCardPackage";
import {
  createStandardCardPackageSecondaryArticles,
  mockCardTitles,
  mockFeatured,
  mockFeaturedDek,
  mockFeaturedTitle,
} from "@/components/StandardCardPackage/StandardCardPackage.mocks";

const defaultProps = {
  featured: mockFeatured,
  secondaryArticles: createStandardCardPackageSecondaryArticles("package"),
  sectionHeader: { label: "iran war" },
  topSpacing: false,
};

describe("StandardCardPackage", () => {
  it("renders the section header label", () => {
    render(<StandardCardPackage {...defaultProps} />);

    expect(
      screen.getByRole("heading", { level: 2, name: "iran war" }),
    ).toBeInTheDocument();
  });

  it("links the section to the package header with aria-labelledby", () => {
    render(<StandardCardPackage {...defaultProps} />);

    const section = screen.getByRole("region");
    const heading = screen.getByRole("heading", {
      level: 2,
      name: "iran war",
    });

    expect(section).toHaveAttribute("aria-labelledby", heading.id);
  });

  it("omits the section header when sectionHeader is not provided", () => {
    render(<StandardCardPackage {...defaultProps} sectionHeader={undefined} />);

    expect(
      screen.queryByRole("heading", { level: 2, name: "iran war" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
  });

  it("renders featured content with dek on desktop only", () => {
    render(<StandardCardPackage {...defaultProps} />);

    expect(
      screen.getAllByRole("heading", { level: 2, name: mockFeaturedTitle }),
    ).toHaveLength(2);
    expect(screen.getAllByText(mockFeaturedDek)).toHaveLength(1);
    const featuredImages = screen
      .getAllByTestId("featured-hero-card")
      .flatMap((card) => within(card).getAllByRole("presentation"));
    expect(featuredImages).toHaveLength(2);
  });

  it("renders up to four fully linked secondary articles with bylines", () => {
    render(<StandardCardPackage {...defaultProps} />);

    expect(screen.getAllByText(mockCardTitles[0])).toHaveLength(2);
    expect(screen.getAllByText(mockCardTitles[1])).toHaveLength(2);
    expect(screen.getAllByText(mockCardTitles[2])).toHaveLength(2);
    expect(screen.getAllByText(mockCardTitles[3])).toHaveLength(2);
    expect(
      screen
        .getAllByRole("link")
        .filter((link) =>
          link.getAttribute("href")?.startsWith("/articles/package-"),
        ),
    ).toHaveLength(8);
    expect(screen.getAllByText("by", { exact: true }).length).toBeGreaterThan(
      0,
    );
    expect(screen.getAllByText("First Last Name").length).toBeGreaterThan(0);
    const secondaryImages = screen
      .getAllByTestId("card-root")
      .flatMap((card) => within(card).queryAllByRole("presentation"));
    expect(secondaryImages).toHaveLength(8);
  });

  it("limits secondary articles to four and omits secondary content when none are provided", () => {
    const { rerender } = render(
      <StandardCardPackage
        {...defaultProps}
        secondaryArticles={createStandardCardPackageSecondaryArticles(
          "overflow",
          6,
        )}
      />,
    );

    expect(
      screen
        .getAllByRole("link")
        .filter((link) =>
          link.getAttribute("href")?.startsWith("/articles/overflow-"),
        ),
    ).toHaveLength(8);

    rerender(<StandardCardPackage {...defaultProps} secondaryArticles={[]} />);

    expect(screen.queryByText(mockCardTitles[0])).not.toBeInTheDocument();
    expect(
      screen.queryByRole("img", { name: "Article thumbnail" }),
    ).not.toBeInTheDocument();
  });

  it("renders the desktop secondary articles as one list in source order", () => {
    render(<StandardCardPackage {...defaultProps} />);

    const lists = screen.getAllByRole("list");
    expect(lists).toHaveLength(2);

    const desktopList = lists[1];
    expect(
      within(desktopList)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual([
      "/articles/package-0",
      "/articles/package-1",
      "/articles/package-2",
      "/articles/package-3",
    ]);
  });

  it("keeps a partial set of secondary articles in source order", () => {
    render(
      <StandardCardPackage
        {...defaultProps}
        secondaryArticles={createStandardCardPackageSecondaryArticles(
          "partial",
          3,
        )}
      />,
    );

    const desktopList = screen.getAllByRole("list")[1];
    expect(
      within(desktopList)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual([
      "/articles/partial-0",
      "/articles/partial-1",
      "/articles/partial-2",
    ]);
  });

  it("links the featured story as a single interactive surface", () => {
    render(<StandardCardPackage {...defaultProps} />);

    const featuredLinks = screen
      .getAllByRole("link")
      .filter((link) => link.getAttribute("href") === mockFeatured.href);

    expect(featuredLinks).toHaveLength(2);
    for (const link of featuredLinks) {
      expect(link).toHaveAttribute("href", mockFeatured.href);
    }
  });

  it("renders the ad slot after the last secondary card", () => {
    render(
      <StandardCardPackage
        {...defaultProps}
        adSlot={<div data-testid="package-ad" />}
      />,
    );

    const desktopList = screen.getAllByRole("list")[1];
    const cells = within(desktopList).getAllByRole("listitem");
    expect(cells.at(-1)).toContainElement(screen.getByTestId("package-ad"));
  });

  it("omits the ad cell when no ad slot is provided", () => {
    render(<StandardCardPackage {...defaultProps} />);

    const desktopList = screen.getAllByRole("list")[1];
    expect(within(desktopList).getAllByRole("listitem")).toHaveLength(4);
  });
});
