import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { GiftUpsellPage } from "@/components/GiftUpsellPage/GiftUpsellPage";

const defaultProps = {
  offerExpiresAt: "May 13th, 2026",
  title: "Gift a Digital Subscription",
  subtitle: "Give the gift of a National Review Digital Subscription",
  plans: [
    { value: "1-month", label: "1 Month", badge: "$7.99" },
    { value: "3-months", label: "3 Months", badge: "$19.99" },
  ],
  defaultPlanValue: "1-month",
  pricePerWeek: "$0.50",
  savingsAmount: "$26",
  weeklyPrice: "$0.50",
  discountPercent: 50,
  dueToday: "$26.00",
  savedAmount: "$26",
};

describe("GiftUpsellPage", () => {
  it("renders the page heading", () => {
    render(<GiftUpsellPage {...defaultProps} />);

    expect(
      screen.getByRole("heading", { name: "A discount just for you" }),
    ).toBeInTheDocument();
  });

  it("renders the offer expiry date", () => {
    render(<GiftUpsellPage {...defaultProps} />);

    expect(screen.getByText("May 13th, 2026")).toBeInTheDocument();
  });

  it("renders the gift card", () => {
    render(<GiftUpsellPage {...defaultProps} />);

    expect(screen.getByText("Gift a Digital Subscription")).toBeInTheDocument();
  });

  it("renders the purchase and skip action buttons", () => {
    render(<GiftUpsellPage {...defaultProps} />);

    expect(
      screen.getByRole("button", { name: "Purchase" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Skip" })).toBeInTheDocument();
  });
});
