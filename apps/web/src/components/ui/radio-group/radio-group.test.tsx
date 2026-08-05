import userEvent from "@testing-library/user-event";
import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it, vi } from "vitest";

import { PaymentGroup } from "@/components/ui/payment-method/payment-group";
import {
  RadioGroup,
  RadioGroupBadge,
  RadioGroupItem,
  RadioGroupOption,
} from "@/components/ui/radio-group/radio-group";

describe("RadioGroup", () => {
  it("renders a radiogroup with options", () => {
    render(
      <RadioGroup aria-label="Plan" defaultValue="b">
        <RadioGroupOption label="Option A" value="a" />
        <RadioGroupOption label="Option B" value="b" />
      </RadioGroup>,
    );

    expect(
      screen.getByRole("radiogroup", { name: "Plan" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(2);
    expect(screen.getByRole("radio", { name: "Option B" })).toBeChecked();
  });

  it("associates each label with its radio control", () => {
    render(
      <RadioGroup defaultValue="a">
        <RadioGroupOption label="First choice" value="a" />
      </RadioGroup>,
    );

    const radio = screen.getByRole("radio", { name: "First choice" });
    const label = screen.getByText("First choice");

    expect(label).toHaveAttribute("for", radio.id);
  });

  it("calls onValueChange when a different option is selected", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <RadioGroup defaultValue="a" onValueChange={onValueChange}>
        <RadioGroupOption label="Option A" value="a" />
        <RadioGroupOption label="Option B" value="b" />
      </RadioGroup>,
    );

    await user.click(screen.getByRole("radio", { name: "Option B" }));

    expect(onValueChange).toHaveBeenCalledWith("b");
  });

  it("applies CTDS checked styles on the selected item", () => {
    render(
      <RadioGroup defaultValue="selected">
        <RadioGroupItem aria-label="Selected" id="selected" value="selected" />
      </RadioGroup>,
    );

    expect(screen.getByRole("radio", { name: "Selected" })).toHaveClass(
      "data-[state=checked]:bg-bg-checkbox-checked-default",
    );
  });

  it("renders an optional paymentMethod slot on RadioGroupOption", () => {
    render(
      <RadioGroup defaultValue="a">
        <RadioGroupOption
          label="Option A"
          paymentMethod={<span data-testid="payment">Visa</span>}
          value="a"
        />
      </RadioGroup>,
    );

    expect(screen.getByTestId("payment")).toBeInTheDocument();
  });

  it("renders RadioGroupBadge with CTDS badge tokens", () => {
    render(<RadioGroupBadge>Badge</RadioGroupBadge>);
    expect(screen.getByText("Badge")).toHaveClass(
      "bg-bg-badge-primary-default",
    );
  });

  it("renders an optional badge slot on RadioGroupOption", () => {
    render(
      <RadioGroup defaultValue="a">
        <RadioGroupOption
          badge={<RadioGroupBadge>Badge</RadioGroupBadge>}
          label="Option A"
          value="a"
        />
      </RadioGroup>,
    );

    expect(screen.getByText("Badge")).toBeInTheDocument();
  });

  it("associates badge text with the radio via aria-describedby", () => {
    render(
      <RadioGroup aria-label="Plan" defaultValue="a">
        <RadioGroupOption
          badge={<RadioGroupBadge>New</RadioGroupBadge>}
          label="Premium plan"
          value="a"
        />
      </RadioGroup>,
    );

    expect(
      screen.getByRole("radio", {
        description: /New/,
        name: "Premium plan",
      }),
    ).toBeInTheDocument();
  });

  it("announces keyboard interaction instructions via aria-describedby", () => {
    render(
      <RadioGroup aria-label="Plan" defaultValue="a">
        <RadioGroupOption label="Option A" value="a" />
      </RadioGroup>,
    );

    expect(
      screen.getByRole("radio", {
        description: /Press Space to select/,
        name: "Option A",
      }),
    ).toBeInTheDocument();
  });

  it("renders PaymentGroup inside the paymentMethod slot", () => {
    render(
      <RadioGroup defaultValue="a">
        <RadioGroupOption
          label="Option A"
          paymentMethod={<PaymentGroup data-testid="payment-group" />}
          value="a"
        />
      </RadioGroup>,
    );

    expect(screen.getByTestId("payment-group")).toBeInTheDocument();
  });

  it("moves focus between options with arrow keys without changing selection", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <RadioGroup
        aria-label="Plan"
        defaultValue="a"
        onValueChange={onValueChange}
      >
        <RadioGroupOption label="Option A" value="a" />
        <RadioGroupOption label="Option B" value="b" />
        <RadioGroupOption label="Option C" value="c" />
      </RadioGroup>,
    );

    screen.getByRole("radio", { name: "Option A" }).focus();
    await user.keyboard("{ArrowDown}");

    expect(screen.getByRole("radio", { name: "Option B" })).toHaveFocus();
    expect(screen.getByRole("radio", { name: "Option A" })).toBeChecked();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("selects the focused option on Space", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <RadioGroup
        aria-label="Plan"
        defaultValue="a"
        onValueChange={onValueChange}
      >
        <RadioGroupOption label="Option A" value="a" />
        <RadioGroupOption label="Option B" value="b" />
      </RadioGroup>,
    );

    screen.getByRole("radio", { name: "Option A" }).focus();
    await user.keyboard("{ArrowDown}");
    await user.keyboard(" ");

    expect(screen.getByRole("radio", { name: "Option B" })).toBeChecked();
    expect(onValueChange).toHaveBeenCalledWith("b");
  });

  it("does not select the focused option on Enter", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <RadioGroup
        aria-label="Plan"
        defaultValue="a"
        onValueChange={onValueChange}
      >
        <RadioGroupOption label="Option A" value="a" />
        <RadioGroupOption label="Option B" value="b" />
      </RadioGroup>,
    );

    screen.getByRole("radio", { name: "Option A" }).focus();
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{Enter}");

    expect(screen.getByRole("radio", { name: "Option A" })).toBeChecked();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("does not select a disabled option", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <RadioGroup
        aria-label="Plan"
        defaultValue="a"
        onValueChange={onValueChange}
      >
        <RadioGroupOption label="Option A" value="a" />
        <RadioGroupOption disabled label="Option B" value="b" />
      </RadioGroup>,
    );

    await user.click(screen.getByRole("radio", { name: "Option B" }));

    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole("radio", { name: "Option A" })).toBeChecked();
  });

  it("exposes payment method brands to assistive tech", () => {
    render(
      <RadioGroup aria-label="Payment" defaultValue="cards">
        <RadioGroupOption
          label="Cards"
          paymentMethod={<PaymentGroup brands={["visa", "mastercard"]} />}
          value="cards"
        />
      </RadioGroup>,
    );

    expect(screen.getByRole("img", { name: "Visa" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Mastercard" })).toBeInTheDocument();
  });

  it("has correct displayNames", () => {
    expect(RadioGroup.displayName).toBe("RadioGroup");
    expect(RadioGroupItem.displayName).toBe("RadioGroupItem");
    expect(RadioGroupOption.displayName).toBe("RadioGroupOption");
  });
});
