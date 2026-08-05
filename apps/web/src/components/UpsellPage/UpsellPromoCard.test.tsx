import { render, screen } from "@/lib/test/test-utils";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { UpsellPromoCard } from "@/components/UpsellPage/UpsellPromoCard";

const defaultProps = {
  title: "Upgrade to Print & NRPLUS Digital",
  pricePerWeek: "$0.23",
  savingsAmount: "$78",
  weeklyPrice: "$1.00",
  discountPercent: 60,
  dueToday: "$52.00",
  savedAmount: "$78",
};

describe("UpsellPromoCard", () => {
  it("renders the plan title", () => {
    render(<UpsellPromoCard {...defaultProps} />);

    expect(
      screen.getByText("Upgrade to Print & NRPLUS Digital"),
    ).toBeInTheDocument();
  });

  it("renders the price and savings badge in the unselected state", () => {
    render(<UpsellPromoCard {...defaultProps} />);

    expect(screen.getByText("$0.23 more per week")).toBeInTheDocument();
    expect(screen.getByText("Save $78")).toBeInTheDocument();
  });

  it("does not show the payment total section when unselected", () => {
    render(<UpsellPromoCard {...defaultProps} />);

    expect(screen.queryByText("Weekly Price")).not.toBeInTheDocument();
    expect(screen.queryByText("Due Today")).not.toBeInTheDocument();
  });

  it("shows the payment total section after selecting the card", async () => {
    const user = userEvent.setup();
    render(<UpsellPromoCard {...defaultProps} />);

    await user.click(
      screen.getByRole("checkbox", {
        name: "Upgrade to Print & NRPLUS Digital",
      }),
    );

    expect(screen.getByText("Weekly Price")).toBeInTheDocument();
    expect(screen.getByText("$1.00")).toBeInTheDocument();
    expect(screen.getByText("60% Discount Applied")).toBeInTheDocument();
    expect(screen.getByText("Due Today")).toBeInTheDocument();
    expect(screen.getByText("$52.00")).toBeInTheDocument();
  });

  it("hides the savings badge after selecting the card", async () => {
    const user = userEvent.setup();
    render(<UpsellPromoCard {...defaultProps} />);

    await user.click(
      screen.getByRole("checkbox", {
        name: "Upgrade to Print & NRPLUS Digital",
      }),
    );

    expect(screen.queryByText("Save $78")).not.toBeInTheDocument();
  });

  it("marks the checkbox as checked when selected", async () => {
    const user = userEvent.setup();
    render(<UpsellPromoCard {...defaultProps} />);

    const checkbox = screen.getByRole("checkbox", {
      name: "Upgrade to Print & NRPLUS Digital",
    });

    expect(checkbox).toHaveAttribute("aria-checked", "false");

    await user.click(checkbox);

    expect(checkbox).toHaveAttribute("aria-checked", "true");
  });
});
