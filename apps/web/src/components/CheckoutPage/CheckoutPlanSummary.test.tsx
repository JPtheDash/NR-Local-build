import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CheckoutPlanSummary } from "@/components/CheckoutPage/CheckoutPlanSummary";

describe("CheckoutPlanSummary", () => {
  it("renders a skeleton when planName is not yet available", () => {
    render(<CheckoutPlanSummary />);
    expect(screen.queryByText("NR+")).not.toBeInTheDocument();
  });

  it("renders the plan name", () => {
    render(<CheckoutPlanSummary planName="NRPLUS Digital Annual" />);
    expect(screen.getByText("NRPLUS Digital Annual")).toBeInTheDocument();
  });

  it("renders the discount label when provided", () => {
    render(
      <CheckoutPlanSummary
        planName="NRPLUS Digital Annual"
        discountLabel="60% Discount Applied"
      />,
    );
    expect(screen.getByText("60% Discount Applied")).toBeInTheDocument();
  });

  it("does not render a badge when discountLabel is omitted", () => {
    render(<CheckoutPlanSummary planName="NRPLUS Digital Monthly" />);
    expect(
      screen.queryByRole("generic", { name: /discount/i }),
    ).not.toBeInTheDocument();
  });
});
