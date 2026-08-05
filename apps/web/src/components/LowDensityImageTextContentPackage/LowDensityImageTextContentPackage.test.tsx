import { describe, expect, it } from "vitest";

import { LowDensityImageTextContentPackage } from "@/components/LowDensityImageTextContentPackage/LowDensityImageTextContentPackage";
import { mockImageTextItems } from "@/components/LowDensityImageTextContentPackage/LowDensityImageTextContentPackage.mocks";
import { render, screen } from "@/lib/test/test-utils";

describe("LowDensityImageTextContentPackage", () => {
  it("renders the section label as the only heading", () => {
    render(
      <LowDensityImageTextContentPackage
        items={mockImageTextItems}
        label="what you get"
      />,
    );

    expect(screen.getAllByRole("heading")).toHaveLength(1);
    expect(
      screen.getByRole("heading", { level: 2, name: "what you get" }),
    ).toBeInTheDocument();
  });

  it("rules the item list above and below", () => {
    render(
      <LowDensityImageTextContentPackage
        items={mockImageTextItems}
        label="what you get"
      />,
    );

    expect(
      screen.getAllByTestId("low-density-image-text-content-package-rule"),
    ).toHaveLength(2);
  });

  it("renders every item as a list item with a decorative image", () => {
    render(
      <LowDensityImageTextContentPackage
        items={mockImageTextItems}
        label="what you get"
      />,
    );

    const listItems = screen.getAllByRole("listitem");

    expect(listItems).toHaveLength(3);
    expect(listItems[0].querySelector("img")?.getAttribute("alt")).toBe("");
    expect(
      screen.getByText(
        "Sharp, principled commentary from America's leading conservative voices",
      ),
    ).toBeInTheDocument();
  });

  it("stacks items full width until lg, then splits the grid into thirds", () => {
    render(
      <LowDensityImageTextContentPackage
        items={mockImageTextItems}
        label="what you get"
      />,
    );

    for (const listItem of screen.getAllByRole("listitem")) {
      expect(listItem).toHaveClass(
        "col-span-4",
        "md:col-span-12",
        "lg:col-span-4",
      );
    }
  });

  it("splits the grid in half for two items rather than leaving a slot empty", () => {
    render(
      <LowDensityImageTextContentPackage
        items={mockImageTextItems.slice(0, 2)}
        label="what you get"
      />,
    );

    const listItems = screen.getAllByRole("listitem");

    expect(listItems).toHaveLength(2);
    expect(listItems[0]).toHaveClass("lg:col-span-6");
    expect(listItems[1]).toHaveClass("lg:col-span-6");
  });

  it("gives a lone item the full grid width", () => {
    render(
      <LowDensityImageTextContentPackage
        items={mockImageTextItems.slice(0, 1)}
        label="what you get"
      />,
    );

    expect(screen.getByRole("listitem")).toHaveClass("lg:col-span-12");
  });

  it("renders the item copy as prose rather than a heading", () => {
    render(
      <LowDensityImageTextContentPackage
        items={mockImageTextItems}
        label="what you get"
      />,
    );

    expect(
      screen.getByText(
        "Rigorously reported, independent of political fashion or media consensus",
      ).tagName,
    ).toBe("P");
  });

  it("renders nothing when there are no items", () => {
    const { container } = render(
      <LowDensityImageTextContentPackage items={[]} label="what you get" />,
    );

    expect(container).toBeEmptyDOMElement();
  });
});
