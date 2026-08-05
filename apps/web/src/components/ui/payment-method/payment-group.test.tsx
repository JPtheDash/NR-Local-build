import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { defaultPaymentBrands } from "@/components/ui/payment-method/payment-brands";
import { PaymentGroup } from "@/components/ui/payment-method/payment-group";

describe("PaymentGroup", () => {
  it("renders all payment brands by default", () => {
    render(<PaymentGroup data-testid="payment-group" />);

    expect(screen.getByTestId("payment-group").children).toHaveLength(
      defaultPaymentBrands.length,
    );
    expect(screen.getByRole("img", { name: "Visa" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "PayPal" })).toBeInTheDocument();
  });

  it("renders only the configured brands", () => {
    render(
      <PaymentGroup
        brands={["visa", "applePay"]}
        data-testid="payment-group"
      />,
    );

    expect(screen.getByTestId("payment-group").children).toHaveLength(2);
    expect(screen.getByRole("img", { name: "Visa" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Apple Pay" })).toBeInTheDocument();
    expect(
      screen.queryByRole("img", { name: "PayPal" }),
    ).not.toBeInTheDocument();
  });

  it("renders amex chip with brand blue fill", () => {
    render(<PaymentGroup brands={["amex"]} />);
    const rects = document.querySelectorAll("svg rect");
    const amexRect = [...rects].find(
      (rect) => rect.getAttribute("fill") === "#1F72CD",
    );
    expect(amexRect).toBeTruthy();
  });

  it("has correct displayName", () => {
    expect(PaymentGroup.displayName).toBe("PaymentGroup");
  });
});
