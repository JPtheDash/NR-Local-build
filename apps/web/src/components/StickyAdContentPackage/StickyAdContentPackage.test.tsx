import { describe, expect, it } from "vitest";

import { StickyAdContentPackage } from "@/components/StickyAdContentPackage/StickyAdContentPackage";
import { makeStickyAdItem } from "@/components/StickyAdContentPackage/StickyAdContentPackage.mocks";
import { render, screen, within } from "@/lib/test/test-utils";
import { stubMatchMedia } from "@/lib/test/match-media-mock";

const testImage = {
  alt: "Article image",
  height: 90,
  src: "/mock-image.jpg",
  width: 160,
};

const makeTestItem = (id: string, title: string) => ({
  ...makeStickyAdItem(id, title),
  image: testImage,
});

const mockItems = [
  makeTestItem("1", "Article One: The First Story"),
  makeTestItem("2", "Article Two: Another Story"),
  makeTestItem("3", "Article Three: Yet Another"),
];

describe("StickyAdContentPackage", () => {
  it("renders the section label as a heading", () => {
    render(
      <StickyAdContentPackage
        items={mockItems}
        label="Must Reads"
        topSpacing={false}
      />,
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "Must Reads" }),
    ).toBeInTheDocument();
  });

  it("links the section to the heading with aria-labelledby", () => {
    render(
      <StickyAdContentPackage
        data-testid="sticky-ad-package"
        items={mockItems}
        label="Must Reads"
        topSpacing={false}
      />,
    );

    const section = screen.getByTestId("sticky-ad-package");
    const heading = screen.getByRole("heading", {
      level: 2,
      name: "Must Reads",
    });

    expect(section).toHaveAttribute("aria-labelledby", heading.id);
  });

  it("renders article titles", () => {
    render(
      <StickyAdContentPackage
        items={mockItems}
        label="Must Reads"
        topSpacing={false}
      />,
    );

    for (const item of mockItems) {
      expect(screen.getAllByText(item.title).length).toBeGreaterThan(0);
    }
  });

  it("renders card lists as semantic lists", () => {
    render(
      <StickyAdContentPackage
        items={mockItems}
        label="Must Reads"
        topSpacing={false}
      />,
    );

    expect(screen.getAllByRole("list").length).toBeGreaterThan(0);
  });

  it("renders the ad placeholder", () => {
    render(
      <StickyAdContentPackage
        items={mockItems}
        label="Must Reads"
        topSpacing={false}
      />,
    );

    expect(screen.getAllByTestId("ad-placeholder").length).toBeGreaterThan(0);
  });

  it("renders nothing when items is empty", () => {
    render(
      <StickyAdContentPackage
        data-testid="sticky-ad-package"
        items={[]}
        label="Must Reads"
        topSpacing={false}
      />,
    );

    expect(screen.queryByTestId("sticky-ad-package")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Must Reads" }),
    ).not.toBeInTheDocument();
  });

  it("renders as a section element", () => {
    render(
      <StickyAdContentPackage
        data-testid="sticky-ad-package"
        items={mockItems}
        label="Must Reads"
        topSpacing={false}
      />,
    );

    expect(screen.getByTestId("sticky-ad-package").tagName).toBe("SECTION");
  });

  it("uses the configured heading level for the section label", () => {
    render(
      <StickyAdContentPackage
        headingAs="h3"
        items={mockItems}
        label="Must Reads"
        topSpacing={false}
      />,
    );

    expect(
      screen.getByRole("heading", { level: 3, name: "Must Reads" }),
    ).toBeInTheDocument();
  });

  it("adds vertical spacing around the desktop ad when there are more than three cards", () => {
    stubMatchMedia(1440);
    render(
      <StickyAdContentPackage
        items={[...mockItems, makeTestItem("4", "Article Four: Fourth Story")]}
        label="Must Reads"
        topSpacing={false}
      />,
    );

    expect(screen.getByTestId("sticky-ad-desktop-rail")).toHaveClass(
      "xl:py-10",
    );
  });

  it("does not add vertical spacing around the desktop ad for a single row of cards", () => {
    stubMatchMedia(1440);
    render(
      <StickyAdContentPackage
        items={mockItems}
        label="Must Reads"
        topSpacing={false}
      />,
    );

    expect(screen.getByTestId("sticky-ad-desktop-rail")).not.toHaveClass(
      "xl:py-10",
    );
  });

  it("uses a portrait ad when desktop content spans multiple rows", () => {
    stubMatchMedia(1440);
    render(
      <StickyAdContentPackage
        items={[...mockItems, makeTestItem("4", "Article Four: Fourth Story")]}
        label="Must Reads"
        topSpacing={false}
      />,
    );

    const desktopAdSlot = within(
      screen.getByTestId("sticky-ad-desktop-rail"),
    ).getByTestId("ad-slot");

    expect(desktopAdSlot).toHaveClass("min-h-[600px]", "w-[300px]");
  });

  it("uses a medium rectangle ad when desktop content is a single row", () => {
    stubMatchMedia(1440);
    render(
      <StickyAdContentPackage
        items={mockItems}
        label="Must Reads"
        topSpacing={false}
      />,
    );

    const desktopAdSlot = within(
      screen.getByTestId("sticky-ad-desktop-rail"),
    ).getByTestId("ad-slot");

    expect(desktopAdSlot).toHaveClass("min-h-[250px]", "w-[300px]");
  });

  it("has correct displayName", () => {
    expect(StickyAdContentPackage.displayName).toBe("StickyAdContentPackage");
  });
});
