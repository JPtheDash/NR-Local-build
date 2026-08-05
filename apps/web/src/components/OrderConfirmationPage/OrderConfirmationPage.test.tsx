import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { OrderConfirmationPage } from "@/components/OrderConfirmationPage/OrderConfirmationPage";
import { render } from "@/lib/test/test-utils";

const defaultProps = {
  planName: "Print & NRPLUS Digital",
  weeklyPrice: "$1.00",
  regularWeeklyPrice: "$2.50",
  discountLabel: "60% Discount Applied",
  salePriceUntil: "Sale price until: May 12, 2027",
  billingNote: "Billed annually",
  salesTaxNote: "Sales tax and shipping costs may apply",
  dueToday: "$52.00",
  savingsLabel: "You saved $78",
  onPurchase: vi.fn(),
};

describe("OrderConfirmationPage", () => {
  it("renders the heading", () => {
    render(<OrderConfirmationPage {...defaultProps} />);
    expect(
      screen.getByRole("heading", { name: "Your Order" }),
    ).toBeInTheDocument();
  });

  it.each([
    { description: "plan name", text: "Print & NRPLUS Digital" },
    { description: "due today amount", text: "$52.00" },
    { description: "discount label", text: "60% Discount Applied" },
    { description: "savings label badge", text: "You saved $78" },
  ])("renders the $description", ({ text }) => {
    render(<OrderConfirmationPage {...defaultProps} />);
    expect(screen.getByText(text)).toBeInTheDocument();
  });

  it("renders the purchase button", () => {
    render(<OrderConfirmationPage {...defaultProps} />);
    expect(
      screen.getByRole("button", { name: "Purchase" }),
    ).toBeInTheDocument();
  });

  it("calls onPurchase when purchase button is clicked", async () => {
    const onPurchase = vi.fn();
    render(<OrderConfirmationPage {...defaultProps} onPurchase={onPurchase} />);
    await userEvent.click(screen.getByRole("button", { name: "Purchase" }));
    expect(onPurchase).toHaveBeenCalledOnce();
  });

  it("disables the purchase button while submitting", () => {
    render(<OrderConfirmationPage {...defaultProps} isSubmitting />);
    expect(screen.getByRole("button", { name: "Purchase" })).toBeDisabled();
  });

  it("does not call onPurchase while submitting", async () => {
    const onPurchase = vi.fn();
    render(
      <OrderConfirmationPage
        {...defaultProps}
        isSubmitting
        onPurchase={onPurchase}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Purchase" }));
    expect(onPurchase).not.toHaveBeenCalled();
  });

  it("renders the plan description when provided", () => {
    render(
      <OrderConfirmationPage
        {...defaultProps}
        planDescription="A great subscription plan"
      />,
    );
    expect(screen.getByText("A great subscription plan")).toBeInTheDocument();
  });
});
