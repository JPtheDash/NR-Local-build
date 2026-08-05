import { describe, expect, it } from "vitest";

import { ValuePropThreeUpContentPackage } from "@/components/ValuePropThreeUp/ValuePropThreeUpContentPackage";
import {
  mockValuePropThreeUpContentPackage,
  mockValuePropThreeUpItems,
  mockValuePropThreeUpLabel,
} from "@/components/ValuePropThreeUp/ValuePropThreeUpContentPackage.mocks";
import { render, screen } from "@/lib/test/test-utils";

describe("ValuePropThreeUpContentPackage", () => {
  it("renders within grid-standard with primary background", () => {
    render(
      <ValuePropThreeUpContentPackage
        {...mockValuePropThreeUpContentPackage}
      />,
    );

    expect(screen.getByTestId("value-prop-three-up")).toHaveClass(
      "grid-standard",
      "bg-bg-base-primary",
    );
  });

  it("associates the section with the section header label", () => {
    render(
      <ValuePropThreeUpContentPackage
        {...mockValuePropThreeUpContentPackage}
      />,
    );

    const section = screen.getByTestId("value-prop-three-up");
    const heading = screen.getByRole("heading", {
      level: 2,
      name: mockValuePropThreeUpLabel,
    });

    expect(section).toHaveAttribute("aria-labelledby", heading.id);
  });

  it("renders all three item texts", () => {
    render(
      <ValuePropThreeUpContentPackage
        {...mockValuePropThreeUpContentPackage}
      />,
    );

    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(
      screen.getByText(
        "Rigorously reported, independent of political fashion or media consensus",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText(
        "Sharp, principled commentary from America's leading conservative voices",
      ),
    ).toHaveLength(2);
  });

  it("renders all three images with alt text", () => {
    render(
      <ValuePropThreeUpContentPackage
        {...mockValuePropThreeUpContentPackage}
      />,
    );

    for (const item of mockValuePropThreeUpItems) {
      expect(
        screen.getByRole("img", { name: item.image.alt }),
      ).toBeInTheDocument();
    }
  });

  it("uses responsive desktop and mobile layout classes", () => {
    render(
      <ValuePropThreeUpContentPackage
        {...mockValuePropThreeUpContentPackage}
      />,
    );

    const list = screen.getByRole("list");

    expect(list).toHaveClass("flex-col", "gap-6", "lg:flex-row");
    expect(list.className).toContain("lg:gap-(--grid-gutter)");
  });

  it("renders provided items when fewer than three are provided", () => {
    render(
      <ValuePropThreeUpContentPackage
        {...mockValuePropThreeUpContentPackage}
        items={mockValuePropThreeUpItems.slice(0, 2)}
      />,
    );

    expect(screen.getByTestId("value-prop-three-up")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });
});
