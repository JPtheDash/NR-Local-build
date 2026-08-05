import { createRef } from "react";
import { render, screen } from "@/lib/test/test-utils";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Switch, SwitchField } from "./switch";

describe("Switch", () => {
  it("renders an accessible switch control", () => {
    render(<Switch aria-label="Airplane mode" />);
    expect(
      screen.getByRole("switch", { name: "Airplane mode" }),
    ).toBeInTheDocument();
  });

  it("calls onCheckedChange when clicked", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();

    render(
      <Switch aria-label="Notifications" onCheckedChange={onCheckedChange} />,
    );

    await user.click(screen.getByRole("switch", { name: "Notifications" }));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("does not call onCheckedChange when readOnly", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();

    render(
      <Switch
        readOnly
        aria-label="Locked"
        defaultChecked
        onCheckedChange={onCheckedChange}
      />,
    );

    const control = screen.getByRole("switch", { name: "Locked" });
    await user.click(control);
    expect(onCheckedChange).not.toHaveBeenCalled();
    expect(control).toHaveAttribute("data-state", "checked");
  });

  it("does not toggle when readOnly and Space is pressed", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();

    render(
      <Switch readOnly aria-label="Locked" onCheckedChange={onCheckedChange} />,
    );

    const control = screen.getByRole("switch", { name: "Locked" });
    control.focus();
    await user.keyboard(" ");
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it("exposes aria-readonly when readOnly", () => {
    render(<Switch readOnly aria-label="Locked" />);
    expect(screen.getByRole("switch", { name: "Locked" })).toHaveAttribute(
      "aria-readonly",
      "true",
    );
  });

  it("does not call onCheckedChange when disabled", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();

    render(
      <Switch
        disabled
        aria-label="Notifications"
        onCheckedChange={onCheckedChange}
      />,
    );

    await user.click(screen.getByRole("switch", { name: "Notifications" }));
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it("merges custom className", () => {
    render(
      <Switch
        aria-label="Airplane mode"
        className="mt-2"
        data-testid="switch"
      />,
    );
    const control = screen.getByTestId("switch");
    expect(control).toHaveClass("mt-2");
    expect(control).toHaveClass("h-6", "w-11");
  });

  it("has correct displayName", () => {
    expect(Switch.displayName).toBe("Switch");
  });

  it("forwards ref to the root element", () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Switch ref={ref} aria-label="Notifications" />);
    expect(ref.current?.tagName).toBe("BUTTON");
  });
});

describe("SwitchField", () => {
  it("renders label", () => {
    render(<SwitchField label="Airplane mode" showDescription={false} />);
    expect(screen.getByText("Airplane mode")).toBeInTheDocument();
    expect(
      screen.getByRole("switch", { name: "Airplane mode" }),
    ).toBeInTheDocument();
  });

  it("associates the label with the switch", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();

    render(
      <SwitchField
        label="Airplane mode"
        showDescription={false}
        onCheckedChange={onCheckedChange}
      />,
    );

    await user.click(screen.getByText("Airplane mode"));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("links description via aria-describedby", () => {
    render(
      <SwitchField label="Notifications" description="Receive push alerts." />,
    );

    const control = screen.getByRole("switch", { name: "Notifications" });
    const description = screen.getByText("Receive push alerts.");

    expect(description).toHaveAttribute("id");
    expect(control).toHaveAttribute(
      "aria-describedby",
      description.getAttribute("id"),
    );
  });

  it("does not toggle when readOnly and the label is clicked", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();

    render(
      <SwitchField
        readOnly
        checked
        label="Airplane mode"
        showDescription={false}
        onCheckedChange={onCheckedChange}
      />,
    );

    const control = screen.getByRole("switch", { name: "Airplane mode" });
    await user.click(screen.getByText("Airplane mode"));
    expect(onCheckedChange).not.toHaveBeenCalled();
    expect(control).toHaveAttribute("data-state", "checked");
  });

  it("renders without a visible label when showLabel is false", () => {
    render(
      <SwitchField
        aria-label="Airplane mode"
        label="Airplane mode"
        showDescription={false}
        showLabel={false}
      />,
    );

    expect(screen.queryByText("Airplane mode")).not.toBeInTheDocument();
    expect(
      screen.getByRole("switch", { name: "Airplane mode" }),
    ).toBeInTheDocument();
  });

  it("has correct displayName", () => {
    expect(SwitchField.displayName).toBe("SwitchField");
  });
});
