import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { SectionHeader } from "@/components/SectionHeader/SectionHeader";

describe("SectionHeader", () => {
  it("renders the label as a semantic heading with uppercase typography", () => {
    render(
      <SectionHeader headingId="package-label" label="the latest" size="md" />,
    );
    const label = screen.getByRole("heading", { level: 2, name: "the latest" });
    expect(label).toHaveAttribute("id", "package-label");
    expect(label).toHaveClass("label-md-all-caps-regular");
  });

  it("renders secondary text with a divider when provided", () => {
    render(
      <SectionHeader
        label="Label"
        secondaryText="Decisions shaping America this week"
        size="sm"
      />,
    );
    expect(screen.getByText("Decisions shaping America this week")).toHaveClass(
      "label-sm-regular",
      "text-text-base-secondary",
    );
    expect(screen.getByText("Label")).toBeInTheDocument();
  });

  it("centers the secondary-text divider at Figma's 12px height", () => {
    render(
      <SectionHeader
        label="Scotus Mostus"
        secondaryText="Decisions shaping America this week"
        size="md"
      />,
    );
    const secondaryText = screen.getByText(
      "Decisions shaping America this week",
    );
    const divider = secondaryText.previousElementSibling;
    expect(divider).toHaveClass("h-3", "self-center", "w-px");
  });

  it("renders the configured heading element", () => {
    render(<SectionHeader headingAs="h3" label="Politics" size="md" />);
    expect(
      screen.getByRole("heading", { level: 3, name: "Politics" }),
    ).toBeInTheDocument();
  });

  it("renders the dot with the tertiary icon color token", () => {
    render(<SectionHeader label="Label" size="sm" />);
    expect(document.querySelector("svg")).toHaveClass(
      "text-text-icon-tertiary",
    );
  });

  it("uses a larger dot for medium and large sizes", () => {
    const { rerender } = render(<SectionHeader label="Label" size="sm" />);
    expect(document.querySelector("svg")).toHaveClass("size-2");

    rerender(<SectionHeader label="Label" size="md" />);
    expect(document.querySelector("svg")).toHaveClass("size-3");

    rerender(<SectionHeader label="Label" size="lg" />);
    expect(document.querySelector("svg")).toHaveClass("size-3");
  });

  it("has correct displayName", () => {
    expect(SectionHeader.displayName).toBe("SectionHeader");
  });
});
