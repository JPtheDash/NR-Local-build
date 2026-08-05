import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/PlanCard/plan-card-pricing-api");

import { fetchPlanCardPricing } from "@/components/PlanCard/plan-card-pricing-api";
import { PlanCardPricingServer } from "@/components/PlanCard/PlanCardPricingServer";

describe("PlanCardPricingServer", () => {
  it("renders price and discount price from the API", async () => {
    vi.mocked(fetchPlanCardPricing).mockResolvedValue({
      price: "$1/week",
      discountPrice: "$2.50/week",
    });

    render(await PlanCardPricingServer({ planId: "monthly" }));

    expect(screen.getByText("$1/week")).toBeInTheDocument();
    expect(screen.getByText("$2.50/week")).toBeInTheDocument();
  });

  it("renders a badge when provided by the API", async () => {
    vi.mocked(fetchPlanCardPricing).mockResolvedValue({
      price: "$.77/week",
      badge: "Best Deal",
    });

    render(await PlanCardPricingServer({ planId: "annual" }));

    expect(screen.getByText("Best Deal")).toBeInTheDocument();
  });

  it("renders nothing in the price row when the API returns no data", async () => {
    vi.mocked(fetchPlanCardPricing).mockResolvedValue({});

    render(await PlanCardPricingServer({ planId: "pwyw" }));

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.queryByText(/\$/)).not.toBeInTheDocument();
  });
});
