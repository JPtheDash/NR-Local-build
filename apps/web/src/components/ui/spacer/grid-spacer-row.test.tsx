import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { GridSpacerRow } from "./grid-spacer-row";

describe("GridSpacerRow", () => {
  it("defaults to lg on mobile and xl on desktop", () => {
    render(<GridSpacerRow />);
    expect(screen.getByTestId("grid-spacer-row-mobile")).toHaveClass("h-16");
    expect(screen.getByTestId("grid-spacer-row-desktop")).toHaveClass("h-20");
  });

  it("shows only one spacer per breakpoint", () => {
    render(<GridSpacerRow />);
    expect(screen.getByTestId("grid-spacer-row-mobile")).toHaveClass(
      "lg:hidden",
    );
    expect(screen.getByTestId("grid-spacer-row-desktop")).toHaveClass(
      "hidden",
      "lg:block",
    );
  });

  it("applies the mobile size override", () => {
    render(<GridSpacerRow size="sm" />);
    expect(screen.getByTestId("grid-spacer-row-mobile")).toHaveClass("h-12");
  });

  it("applies the desktop size override", () => {
    render(<GridSpacerRow desktopSize="md" />);
    expect(screen.getByTestId("grid-spacer-row-desktop")).toHaveClass("h-14");
  });

  it("spans the full grid at every breakpoint", () => {
    render(<GridSpacerRow />);
    expect(screen.getByTestId("grid-spacer-row-mobile")).toHaveClass(
      "col-span-4",
      "md:col-span-12",
    );
    expect(screen.getByTestId("grid-spacer-row-desktop")).toHaveClass(
      "col-span-4",
      "md:col-span-12",
    );
  });

  it("has correct displayName", () => {
    expect(GridSpacerRow.displayName).toBe("GridSpacerRow");
  });
});
