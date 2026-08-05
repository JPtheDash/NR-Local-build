import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { render, screen } from "@/lib/test/test-utils";

import { SelectField } from "./select-field";
import { SelectGroup, SelectItem, SelectLabel } from "./select";

// Radix Select relies on pointer-capture and scrollIntoView APIs jsdom lacks.
beforeAll(() => {
  Element.prototype.hasPointerCapture = () => false;
  Element.prototype.setPointerCapture = () => {};
  Element.prototype.releasePointerCapture = () => {};
  Element.prototype.scrollIntoView = () => {};
});

describe("SelectField", () => {
  it("renders a labeled trigger with a placeholder and helper text", () => {
    render(
      <SelectField
        description="Helper text goes here"
        label="Label text here"
        placeholder="Select text here"
      >
        <SelectGroup>
          <SelectLabel>Label</SelectLabel>
          <SelectItem value="option-1">Option 1</SelectItem>
        </SelectGroup>
      </SelectField>,
    );

    expect(
      screen.getByRole("combobox", { name: "Label text here" }),
    ).toHaveTextContent("Select text here");
    expect(screen.getByText("Helper text goes here")).toBeInTheDocument();
  });

  it("associates the helper text with the trigger via aria-describedby", () => {
    render(
      <SelectField
        description="Helper text goes here"
        id="timezone"
        label="Timezone"
      >
        <SelectItem value="option-1">Option 1</SelectItem>
      </SelectField>,
    );

    const trigger = screen.getByRole("combobox", { name: "Timezone" });
    expect(trigger.getAttribute("aria-describedby")).toBe(
      screen.getByText("Helper text goes here").id,
    );
  });

  it("marks the trigger invalid and links the error message on error", () => {
    render(
      <SelectField
        description="Helper text goes here"
        label="Timezone"
        status="error"
      >
        <SelectItem value="option-1">Option 1</SelectItem>
      </SelectField>,
    );

    const trigger = screen.getByRole("combobox", { name: "Timezone" });
    expect(trigger).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Helper text goes here",
    );
    expect(trigger.getAttribute("aria-errormessage")).toBe(
      screen.getByRole("alert").id,
    );
  });

  it("announces success helper text with role status", () => {
    render(
      <SelectField description="Looks good" label="Timezone" status="success">
        <SelectItem value="option-1">Option 1</SelectItem>
      </SelectField>,
    );

    expect(screen.getByRole("status")).toHaveTextContent("Looks good");
  });

  it("calls onValueChange when an option is selected", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <SelectField
        defaultOpen
        label="Timezone"
        onValueChange={onValueChange}
        placeholder="Select text here"
      >
        <SelectItem value="option-1">Option 1</SelectItem>
        <SelectItem value="option-2">Option 2</SelectItem>
      </SelectField>,
    );

    await user.click(screen.getByRole("option", { name: "Option 2" }));

    expect(onValueChange).toHaveBeenCalledWith("option-2");
  });

  it("disables the trigger when disabled", () => {
    render(
      <SelectField disabled label="Timezone" placeholder="Select text here">
        <SelectItem value="option-1">Option 1</SelectItem>
      </SelectField>,
    );

    expect(screen.getByRole("combobox", { name: "Timezone" })).toBeDisabled();
  });

  it("has the correct displayName", () => {
    expect(SelectField.displayName).toBe("SelectField");
  });
});
