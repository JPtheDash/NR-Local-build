import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { render, screen } from "@/lib/test/test-utils";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "./select";

// Radix Select relies on pointer-capture and scrollIntoView APIs jsdom lacks.
beforeAll(() => {
  Element.prototype.hasPointerCapture = () => false;
  Element.prototype.setPointerCapture = () => {};
  Element.prototype.releasePointerCapture = () => {};
  Element.prototype.scrollIntoView = () => {};
});

describe("Select", () => {
  it("renders a closed trigger with an accessible name", () => {
    render(
      <Select defaultValue="us">
        <SelectTrigger aria-label="Country code" className="w-18.5">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>North America</SelectLabel>
            <SelectItem value="us">United States of America +1</SelectItem>
            <SelectItem value="option-2">Option 2</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>,
    );

    expect(
      screen.getByRole("combobox", { name: "Country code" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("option", { name: "Option 2" }),
    ).not.toBeInTheDocument();
  });

  it("shows the selected value in the trigger", () => {
    render(
      <Select defaultValue="us">
        <SelectTrigger aria-label="Country code" className="w-18.5">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="us">United States of America +1</SelectItem>
        </SelectContent>
      </Select>,
    );

    expect(
      screen.getByRole("combobox", { name: "Country code" }),
    ).toHaveTextContent("United States of America +1");
  });

  it("renders the grouped label and options when open", () => {
    render(
      <Select defaultOpen defaultValue="us">
        <SelectTrigger aria-label="Country code" className="w-18.5">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>North America</SelectLabel>
            <SelectItem value="us">United States of America +1</SelectItem>
            <SelectItem value="option-2">Option 2</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>,
    );

    expect(screen.getByText("North America")).toBeInTheDocument();
    expect(
      screen.getByRole("option", { name: "United States of America +1" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("option", { name: "Option 2" }),
    ).toBeInTheDocument();
  });

  it("calls onValueChange when a different option is selected", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Select defaultOpen defaultValue="us" onValueChange={onValueChange}>
        <SelectTrigger aria-label="Country code" className="w-18.5">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>North America</SelectLabel>
            <SelectItem value="us">United States of America +1</SelectItem>
            <SelectItem value="option-2">Option 2</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>,
    );

    await user.click(screen.getByRole("option", { name: "Option 2" }));

    expect(onValueChange).toHaveBeenCalledWith("option-2");
  });

  it("applies the error status styling to the trigger", () => {
    render(
      <Select defaultValue="us">
        <SelectTrigger aria-label="Country code" status="error">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="us">United States of America +1</SelectItem>
        </SelectContent>
      </Select>,
    );

    expect(screen.getByRole("combobox", { name: "Country code" })).toHaveClass(
      "border-border-input-error",
    );
  });

  it("renders a leading check on the selected item when withIndicator is set", () => {
    render(
      <Select defaultOpen defaultValue="us">
        <SelectTrigger aria-label="Country code" className="w-18.5">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="us" withIndicator>
            United States of America +1
          </SelectItem>
          <SelectItem value="option-2" withIndicator>
            Option 2
          </SelectItem>
        </SelectContent>
      </Select>,
    );

    const selectedOption = screen.getByRole("option", {
      name: "United States of America +1",
    });
    const unselectedOption = screen.getByRole("option", { name: "Option 2" });

    // eslint-disable-next-line testing-library/no-node-access -- decorative check svg has no ARIA role
    expect(selectedOption.querySelector("svg")).toBeInTheDocument();
    // eslint-disable-next-line testing-library/no-node-access -- indicator only renders for the checked item
    expect(unselectedOption.querySelector("svg")).not.toBeInTheDocument();
  });

  it("has correct displayNames", () => {
    expect(SelectTrigger.displayName).toBe("SelectTrigger");
    expect(SelectContent.displayName).toBe("SelectContent");
    expect(SelectItem.displayName).toBe("SelectItem");
    expect(SelectLabel.displayName).toBe("SelectLabel");
    expect(SelectSeparator.displayName).toBe("SelectSeparator");
  });
});
