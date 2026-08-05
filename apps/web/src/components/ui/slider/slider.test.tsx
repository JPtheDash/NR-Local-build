import { createRef } from "react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { render, screen } from "@/lib/test/test-utils";

import { Slider } from "./slider";

const labels = { minThumbLabel: "From year", maxThumbLabel: "To year" };

describe("Slider", () => {
  it("renders a thumb for each end of the range with the correct bounds", () => {
    render(<Slider min={1955} max={2026} value={[1990, 2010]} {...labels} />);

    const [minThumb, maxThumb] = screen.getAllByRole("slider");
    expect(minThumb).toHaveAttribute("aria-valuenow", "1990");
    expect(maxThumb).toHaveAttribute("aria-valuenow", "2010");
    expect(minThumb).toHaveAttribute("aria-valuemin", "1955");
    expect(maxThumb).toHaveAttribute("aria-valuemax", "2026");
  });

  it("labels each thumb for assistive technology", () => {
    render(<Slider min={1955} max={2026} value={[1990, 2010]} {...labels} />);

    expect(
      screen.getByRole("slider", { name: "From year" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "To year" })).toBeInTheDocument();
  });

  it("calls onValueChange when a thumb moves via the keyboard", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Slider
        min={1955}
        max={2026}
        value={[1990, 2010]}
        onValueChange={onValueChange}
        {...labels}
      />,
    );

    const [minThumb] = screen.getAllByRole("slider");
    minThumb.focus();
    await user.keyboard("{ArrowRight}");

    expect(onValueChange).toHaveBeenCalledWith([1991, 2010]);
  });

  it("calls onValueCommit once the keyboard interaction settles", async () => {
    const user = userEvent.setup();
    const onValueCommit = vi.fn();

    render(
      <Slider
        min={1955}
        max={2026}
        value={[1990, 2010]}
        onValueCommit={onValueCommit}
        {...labels}
      />,
    );

    const [minThumb] = screen.getAllByRole("slider");
    minThumb.focus();
    await user.keyboard("{ArrowRight}");

    expect(onValueCommit).toHaveBeenCalledWith([1991, 2010]);
  });

  it("has correct displayName", () => {
    expect(Slider.displayName).toBe("Slider");
  });

  it("forwards ref to the root element", () => {
    const ref = createRef<HTMLSpanElement>();
    render(
      <Slider
        ref={ref}
        min={1955}
        max={2026}
        value={[1990, 2010]}
        {...labels}
      />,
    );
    expect(ref.current).not.toBeNull();
  });
});
