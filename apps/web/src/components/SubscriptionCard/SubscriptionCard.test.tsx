import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SubscriptionCard } from "@/components/SubscriptionCard/SubscriptionCard";

describe("SubscriptionCard", () => {
  it("renders the plan name", () => {
    render(<SubscriptionCard planName="NRPLUS Digital" />);
    expect(screen.getByText("NRPLUS Digital")).toBeInTheDocument();
  });

  it("renders the discount label when provided", () => {
    render(
      <SubscriptionCard
        planName="NRPLUS Digital"
        discountLabel="20% Discount Applied"
      />,
    );
    expect(screen.getByText("20% Discount Applied")).toBeInTheDocument();
  });
});
