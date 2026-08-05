import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { Eyebrow } from "@/components/Eyebrow/Eyebrow";

describe("Eyebrow", () => {
  it("renders children", () => {
    render(<Eyebrow>Politics</Eyebrow>);
    expect(screen.getByText("Politics")).toBeInTheDocument();
  });

  it("defaults to the regular variant", () => {
    render(<Eyebrow>Test</Eyebrow>);
    expect(screen.getByText("Test")).toHaveClass("text-text-eyebrow-regular");
  });

  it("applies the regular variant token class when set explicitly", () => {
    render(<Eyebrow variant="regular">Test</Eyebrow>);
    expect(screen.getByText("Test")).toHaveClass("text-text-eyebrow-regular");
  });

  it("applies the darker variant token class and not the regular one", () => {
    render(<Eyebrow variant="darker">Test</Eyebrow>);
    const eyebrow = screen.getByText("Test");
    expect(eyebrow).toHaveClass("text-text-eyebrow-darker");
    expect(eyebrow).not.toHaveClass("text-text-eyebrow-regular");
  });

  it("merges className onto the base classes", () => {
    render(<Eyebrow className="mt-4">Test</Eyebrow>);
    const eyebrow = screen.getByText("Test");
    expect(eyebrow).toHaveClass("mt-4");
    expect(eyebrow).toHaveClass("eyebrow-sm-medium");
  });

  it("never applies dark: or light: prefixed classes", () => {
    render(<Eyebrow variant="darker">Test</Eyebrow>);
    const { className } = screen.getByText("Test");
    expect(className).not.toMatch(/(^|\s)dark:/);
    expect(className).not.toMatch(/(^|\s)light:/);
  });

  it("renders as a p element", () => {
    render(<Eyebrow>Test</Eyebrow>);
    expect(screen.getByText("Test").tagName).toBe("P");
  });
});
