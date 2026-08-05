import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { Label } from "@/components/Label/Label";

describe("Label", () => {
  it("renders children", () => {
    render(<Label htmlFor="terms">Accept terms and conditions</Label>);
    expect(screen.getByText("Accept terms and conditions")).toBeInTheDocument();
  });

  it("renders a <label> element", () => {
    render(<Label htmlFor="subscribe">Subscribe</Label>);
    expect(screen.getByText("Subscribe").tagName).toBe("LABEL");
  });

  it("associates with a form control via htmlFor", () => {
    render(
      <>
        <Label htmlFor="email">Email address</Label>
        <input id="email" type="email" />
      </>,
    );
    expect(screen.getByLabelText("Email address")).toBeInTheDocument();
  });

  it("merges className onto the label", () => {
    render(
      <Label className="mt-2" htmlFor="extra-class">
        Extra class
      </Label>,
    );
    expect(screen.getByText("Extra class")).toHaveClass("mt-2");
  });
});
