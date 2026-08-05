import { createRef } from "react";
import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { Spacer } from "./spacer";

describe("Spacer", () => {
  it("renders a decorative block hidden from assistive tech", () => {
    render(<Spacer data-testid="spacer" />);
    const spacer = screen.getByTestId("spacer");
    expect(spacer).toHaveAttribute("aria-hidden", "true");
    expect(spacer).not.toHaveAttribute("tabindex");
  });

  it("defaults to xl height", () => {
    render(<Spacer data-testid="spacer" />);
    expect(screen.getByTestId("spacer")).toHaveClass("h-20");
  });

  it("applies lg height when size is lg", () => {
    render(<Spacer data-testid="spacer" size="lg" />);
    expect(screen.getByTestId("spacer")).toHaveClass("h-16");
  });

  it("applies md height when size is md", () => {
    render(<Spacer data-testid="spacer" size="md" />);
    expect(screen.getByTestId("spacer")).toHaveClass("h-14");
  });

  it("applies sm height when size is sm", () => {
    render(<Spacer data-testid="spacer" size="sm" />);
    expect(screen.getByTestId("spacer")).toHaveClass("h-12");
  });

  it("merges custom className", () => {
    render(<Spacer className="max-w-sm" data-testid="spacer" />);
    const spacer = screen.getByTestId("spacer");
    expect(spacer).toHaveClass("max-w-sm");
    expect(spacer).toHaveClass("w-full");
  });

  it("has correct displayName", () => {
    expect(Spacer.displayName).toBe("Spacer");
  });

  it("forwards ref to the root element", () => {
    const ref = createRef<HTMLDivElement>();
    render(<Spacer ref={ref} />);
    expect(ref.current?.tagName).toBe("DIV");
  });
});
