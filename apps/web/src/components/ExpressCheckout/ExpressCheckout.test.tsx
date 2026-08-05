import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { ExpressCheckout } from "@/components/ExpressCheckout/ExpressCheckout";

describe("ExpressCheckout", () => {
  it("renders express checkout heading and payment method buttons", () => {
    render(<ExpressCheckout />);

    expect(screen.getByText("Express Checkout")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Apple Pay" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Google Pay" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "PayPal" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Amazon Pay" }),
    ).toBeInTheDocument();
  });
});
