import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { render, screen } from "@/lib/test/test-utils";

import { ShippingForm } from "./ShippingForm";

const defaultCountrySettings = {
  availableCountries: ["US"] as const,
  defaultCountry: "US" as const,
};

describe("ShippingForm", () => {
  const defaultProps = {
    countrySettings: defaultCountrySettings,
    onSubmit: vi.fn(),
  };

  it("renders the heading", () => {
    render(<ShippingForm {...defaultProps} />);
    expect(screen.getByText("Shipping Address")).toBeInTheDocument();
  });

  it("renders the required fields note", () => {
    render(<ShippingForm {...defaultProps} />);
    expect(screen.getByText("*Required fields")).toBeInTheDocument();
  });

  it("renders required field labels", () => {
    render(<ShippingForm {...defaultProps} />);
    expect(screen.getByText("First Name*")).toBeInTheDocument();
    expect(screen.getByText("Last Name*")).toBeInTheDocument();
    expect(screen.getByText("Address Line 1*")).toBeInTheDocument();
    expect(screen.getByText("City*")).toBeInTheDocument();
    expect(screen.getByText("State*")).toBeInTheDocument();
    expect(screen.getByText("Zip Code*")).toBeInTheDocument();
  });

  it("shows Add buttons for optional fields instead of labels", () => {
    render(<ShippingForm {...defaultProps} />);
    expect(
      screen.getByRole("button", { name: "+ Add Company / Care Of" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "+ Add Apt / Suite / Other" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Company or Care Of")).not.toBeInTheDocument();
    expect(
      screen.queryByText("Address Line 2 or Apt No"),
    ).not.toBeInTheDocument();
  });

  it("renders the Continue button", () => {
    render(<ShippingForm {...defaultProps} />);
    expect(
      screen.getByRole("button", { name: "Continue" }),
    ).toBeInTheDocument();
  });

  it("reveals company field when Add Company button is clicked", async () => {
    const user = userEvent.setup();
    render(<ShippingForm {...defaultProps} />);
    await user.click(
      screen.getByRole("button", { name: "+ Add Company / Care Of" }),
    );
    expect(screen.getByText("Company or Care Of")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "+ Add Company / Care Of" }),
    ).not.toBeInTheDocument();
  });

  it("reveals address line 2 field when Add Address Line 2 button is clicked", async () => {
    const user = userEvent.setup();
    render(<ShippingForm {...defaultProps} />);
    await user.click(
      screen.getByRole("button", { name: "+ Add Apt / Suite / Other" }),
    );
    expect(screen.getByText("Address Line 2 or Apt No")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "+ Add Apt / Suite / Other" }),
    ).not.toBeInTheDocument();
  });

  it("submits a valid US address", async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    render(<ShippingForm {...defaultProps} onSubmit={onSubmit} />);

    await user.type(screen.getByPlaceholderText("First Name"), "Jane");
    await user.type(screen.getByPlaceholderText("Last Name"), "Doe");
    await user.type(screen.getByPlaceholderText("Street Address"), "123 Main");
    await user.type(screen.getByPlaceholderText("City"), "New York");
    await user.selectOptions(screen.getByLabelText("State*"), "NY");
    await user.type(screen.getByPlaceholderText("12345"), "10001");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(onSubmit).toHaveBeenCalledWith({
      firstName: "Jane",
      lastName: "Doe",
      company: "",
      addressLine1: "123 Main",
      addressLine2: "",
      city: "New York",
      country: "US",
      state: "NY",
      postalCode: "10001",
    });
  });

  it("rejects an invalid US ZIP code", async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    render(<ShippingForm {...defaultProps} onSubmit={onSubmit} />);

    await user.type(screen.getByPlaceholderText("First Name"), "Jane");
    await user.type(screen.getByPlaceholderText("Last Name"), "Doe");
    await user.type(screen.getByPlaceholderText("Street Address"), "123 Main");
    await user.type(screen.getByPlaceholderText("City"), "New York");
    await user.selectOptions(screen.getByLabelText("State*"), "NY");
    await user.type(screen.getByPlaceholderText("12345"), "1000");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText("Enter a valid ZIP code")).toBeInTheDocument();
  });

  it("switches to Canadian provinces and postal validation", async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    render(
      <ShippingForm
        countrySettings={{
          availableCountries: ["US", "CA"],
          defaultCountry: "US",
        }}
        onSubmit={onSubmit}
      />,
    );

    await user.selectOptions(screen.getByLabelText("Country*"), "CA");
    expect(screen.getByText("Province*")).toBeInTheDocument();
    expect(screen.getByText("Postal Code*")).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText("First Name"), "Jane");
    await user.type(screen.getByPlaceholderText("Last Name"), "Doe");
    await user.type(screen.getByPlaceholderText("Street Address"), "123 Main");
    await user.type(screen.getByPlaceholderText("City"), "Toronto");
    await user.selectOptions(screen.getByLabelText("Province*"), "ON");
    await user.type(screen.getByPlaceholderText("A1A 1A1"), "K1A 0B1");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(onSubmit).toHaveBeenCalledWith({
      firstName: "Jane",
      lastName: "Doe",
      company: "",
      addressLine1: "123 Main",
      addressLine2: "",
      city: "Toronto",
      country: "CA",
      state: "ON",
      postalCode: "K1A 0B1",
    });
  });
});
