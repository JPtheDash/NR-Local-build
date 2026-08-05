import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { Separator } from "@/components/ui/separator/separator";

describe("Separator", () => {
  it("renders a horizontal light separator by default", () => {
    render(<Separator data-testid="separator" />);
    const separator = screen.getByTestId("separator");
    expect(separator).toHaveClass(
      "h-px",
      "w-full",
      "bg-border-separator-default",
    );
    expect(separator).toHaveAttribute("aria-hidden", "true");
    expect(separator).not.toHaveAttribute("role");
  });

  it("renders a vertical dark separator with flex-friendly sizing", () => {
    render(
      <Separator color="dark" data-testid="separator" orientation="vertical" />,
    );
    const separator = screen.getByTestId("separator");
    expect(separator).toHaveClass(
      "min-h-0",
      "self-stretch",
      "w-px",
      "bg-border-separator-darker",
    );
  });

  it("stretches vertically inside a flex row without an explicit height on the separator", () => {
    render(
      <div className="flex h-12 items-stretch">
        <Separator data-testid="separator" orientation="vertical" />
      </div>,
    );
    expect(screen.getByTestId("separator")).toHaveClass("self-stretch");
  });

  it("exposes separator semantics when not decorative", () => {
    render(
      <Separator
        data-testid="separator"
        decorative={false}
        orientation="vertical"
      />,
    );
    const separator = screen.getByTestId("separator");
    expect(separator).toHaveAttribute("role", "separator");
    expect(separator).toHaveAttribute("aria-orientation", "vertical");
    expect(separator).not.toHaveAttribute("aria-hidden");
  });

  it("merges className onto the separator", () => {
    render(<Separator className="max-w-xs" data-testid="separator" />);
    expect(screen.getByTestId("separator")).toHaveClass("max-w-xs");
  });
});
