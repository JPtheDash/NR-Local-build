import { createRef } from "react";
import { render, screen } from "@/lib/test/test-utils";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Checkbox, CheckboxField } from "./checkbox";

describe("Checkbox", () => {
  it("renders an accessible checkbox control", () => {
    render(<Checkbox aria-label="Accept terms" />);
    expect(
      screen.getByRole("checkbox", { name: "Accept terms" }),
    ).toBeInTheDocument();
  });

  it("calls onCheckedChange when clicked", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();

    render(
      <Checkbox aria-label="Subscribe" onCheckedChange={onCheckedChange} />,
    );

    await user.click(screen.getByRole("checkbox", { name: "Subscribe" }));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("does not call onCheckedChange when readOnly", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();

    render(
      <Checkbox
        readOnly
        aria-label="Locked"
        defaultChecked
        onCheckedChange={onCheckedChange}
      />,
    );

    const control = screen.getByRole("checkbox", { name: "Locked" });
    await user.click(control);
    expect(onCheckedChange).not.toHaveBeenCalled();
    expect(control).toHaveAttribute("data-state", "checked");
  });

  it("does not toggle when readOnly and Space is pressed", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();

    render(
      <Checkbox
        readOnly
        aria-label="Locked"
        onCheckedChange={onCheckedChange}
      />,
    );

    const control = screen.getByRole("checkbox", { name: "Locked" });
    control.focus();
    await user.keyboard(" ");
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it("exposes aria-readonly when readOnly", () => {
    render(<Checkbox readOnly aria-label="Locked" />);
    expect(screen.getByRole("checkbox", { name: "Locked" })).toHaveAttribute(
      "aria-readonly",
      "true",
    );
  });

  it("merges custom className", () => {
    render(
      <Checkbox aria-label="Terms" className="mt-2" data-testid="checkbox" />,
    );
    const control = screen.getByTestId("checkbox");
    expect(control).toHaveClass("mt-2");
    expect(control).toHaveClass("size-5");
  });

  it("renders circular variant with 28px control", () => {
    render(
      <Checkbox
        aria-label="Circular"
        data-testid="checkbox"
        variant="circular"
      />,
    );
    expect(screen.getByTestId("checkbox")).toHaveClass(
      "size-7",
      "rounded-full",
    );
  });

  it("toggles circular-add variant", async () => {
    const user = userEvent.setup();
    render(<Checkbox aria-label="Add item" variant="circular-add" />);
    const control = screen.getByRole("checkbox", { name: "Add item" });
    expect(control).toHaveAttribute("data-state", "unchecked");
    await user.click(control);
    expect(control).toHaveAttribute("data-state", "checked");
  });

  it("has correct displayName", () => {
    expect(Checkbox.displayName).toBe("Checkbox");
  });

  it("forwards ref to the root element", () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Checkbox ref={ref} aria-label="Subscribe" />);
    expect(ref.current?.tagName).toBe("BUTTON");
  });
});

describe("CheckboxField", () => {
  it("renders label and description", () => {
    render(
      <CheckboxField
        label="Email updates"
        description="Receive weekly digests."
      />,
    );

    expect(screen.getByText("Email updates")).toBeInTheDocument();
    expect(screen.getByText("Receive weekly digests.")).toBeInTheDocument();
    expect(
      screen.getByRole("checkbox", { name: "Email updates" }),
    ).toBeInTheDocument();
  });

  it("associates the label with the checkbox", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();

    render(
      <CheckboxField
        label="Terms"
        showDescription={false}
        onCheckedChange={onCheckedChange}
      />,
    );

    await user.click(screen.getByText("Terms"));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("supports indeterminate state", () => {
    render(<CheckboxField checked="indeterminate" label="Select all" />);
    expect(
      screen.getByRole("checkbox", { name: "Select all" }),
    ).toHaveAttribute("data-state", "indeterminate");
  });

  it("links description via aria-describedby", () => {
    render(
      <CheckboxField
        label="Notifications"
        description="Includes product updates."
      />,
    );

    const control = screen.getByRole("checkbox", { name: "Notifications" });
    const description = screen.getByText("Includes product updates.");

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
      <CheckboxField
        readOnly
        checked
        label="Terms"
        showDescription={false}
        onCheckedChange={onCheckedChange}
      />,
    );

    const control = screen.getByRole("checkbox", { name: "Terms" });
    await user.click(screen.getByText("Terms"));
    expect(onCheckedChange).not.toHaveBeenCalled();
    expect(control).toHaveAttribute("data-state", "checked");
  });

  it("has correct displayName", () => {
    expect(CheckboxField.displayName).toBe("CheckboxField");
  });
});
