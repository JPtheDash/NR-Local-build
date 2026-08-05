import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { render, screen } from "@/lib/test/test-utils";

import { CheckoutShippingView } from "./CheckoutShippingView";

const defaultProps = {
  emailStatus: "not-recognized" as const,
  planName: "NRPLUS Digital Monthly",
  countrySettings: {
    availableCountries: ["US"] as const,
    defaultCountry: "US" as const,
  },
  onSignInClick: vi.fn(),
  onLogOut: vi.fn(),
  onContinue: vi.fn(),
};

async function fillRequiredShippingFields(
  user: ReturnType<typeof userEvent.setup>,
) {
  await user.type(screen.getByPlaceholderText("First Name"), "Jane");
  await user.type(screen.getByPlaceholderText("Last Name"), "Doe");
  await user.type(screen.getByPlaceholderText("Street Address"), "123 Main St");
  await user.type(screen.getByPlaceholderText("City"), "New York");
  await user.selectOptions(screen.getByLabelText("State*"), "NY");
  await user.type(screen.getByPlaceholderText("12345"), "10001");
}

describe("CheckoutShippingView", () => {
  it("renders the shipping form heading", () => {
    render(<CheckoutShippingView {...defaultProps} />);
    expect(screen.getByText("Shipping Address")).toBeInTheDocument();
  });

  it("renders the subscription card with plan name", () => {
    render(<CheckoutShippingView {...defaultProps} />);
    expect(screen.getByText("NRPLUS Digital Monthly")).toBeInTheDocument();
  });

  it("renders the legal agreement text", () => {
    render(<CheckoutShippingView {...defaultProps} />);
    expect(screen.getByText(/By purchasing/)).toBeInTheDocument();
  });

  it("renders sign-in prompt when emailStatus is recognized", () => {
    render(<CheckoutShippingView {...defaultProps} emailStatus="recognized" />);
    expect(screen.getByText(/Already have an account/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
  });

  it("renders log out button when emailStatus is signed-in", () => {
    render(<CheckoutShippingView {...defaultProps} emailStatus="signed-in" />);
    expect(screen.getByRole("button", { name: "Log out" })).toBeInTheDocument();
  });

  it("shows no account action row when emailStatus is not-recognized", () => {
    render(<CheckoutShippingView {...defaultProps} />);
    expect(
      screen.queryByText(/Already have an account/),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Log out" }),
    ).not.toBeInTheDocument();
  });

  it("calls onContinue when the form is valid and Continue is clicked", async () => {
    const onContinue = vi.fn();
    const user = userEvent.setup();
    render(<CheckoutShippingView {...defaultProps} onContinue={onContinue} />);
    await fillRequiredShippingFields(user);
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(onContinue).toHaveBeenCalledOnce();
  });
});
