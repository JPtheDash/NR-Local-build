import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { render, screen } from "@/lib/test/test-utils";

import { PhoneInput } from "./phone-input";

// Radix Select relies on pointer-capture and scrollIntoView APIs jsdom lacks.
beforeAll(() => {
  Element.prototype.hasPointerCapture = () => false;
  Element.prototype.setPointerCapture = () => {};
  Element.prototype.releasePointerCapture = () => {};
  Element.prototype.scrollIntoView = () => {};
});

describe("PhoneInput", () => {
  it("renders a labeled phone field and the country-code trigger", () => {
    render(<PhoneInput />);

    expect(screen.getByLabelText("Your cell phone")).toBeInTheDocument();
    expect(
      screen.getByRole("combobox", { name: "Country code" }),
    ).toHaveTextContent("+1");
  });

  it("shows the placeholder from Figma by default", () => {
    render(<PhoneInput />);

    expect(screen.getByPlaceholderText("(123) 123-1234")).toBeInTheDocument();
  });

  it("calls onChange with the typed value", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<PhoneInput onChange={onChange} />);

    await user.type(screen.getByLabelText("Your cell phone"), "5");

    expect(onChange).toHaveBeenCalledWith("5");
  });

  it("clears the value when the clear button is pressed", async () => {
    const user = userEvent.setup();

    render(<PhoneInput defaultValue="(123) 123-1234" />);

    const input = screen.getByLabelText("Your cell phone");
    expect(input).toHaveValue("(123) 123-1234");

    await user.click(screen.getByRole("button", { name: "Clear" }));

    expect(input).toHaveValue("");
  });

  it("announces success helper text with role status", () => {
    render(
      <PhoneInput
        defaultValue="(123) 123-1234"
        description="Helper text goes here"
        status="success"
      />,
    );

    expect(screen.getByRole("status")).toHaveTextContent(
      "Helper text goes here",
    );
  });

  it("links the error helper text via aria-errormessage", () => {
    render(
      <PhoneInput
        description="Helper text goes here"
        id="phone"
        status="error"
      />,
    );

    const input = screen.getByLabelText("Your cell phone");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Helper text goes here",
    );
    expect(input.getAttribute("aria-errormessage")).toBe(
      screen.getByRole("alert").id,
    );
  });

  it("calls onCountryCodeChange when a different country is selected", async () => {
    const user = userEvent.setup();
    const onCountryCodeChange = vi.fn();

    render(
      <PhoneInput
        defaultCountryMenuOpen
        onCountryCodeChange={onCountryCodeChange}
      />,
    );

    await user.click(screen.getByRole("option", { name: "Canada +1" }));

    expect(onCountryCodeChange).toHaveBeenCalledWith("CA");
  });

  it("has the correct displayName", () => {
    expect(PhoneInput.displayName).toBe("PhoneInput");
  });
});
