import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { PlanCard } from "@/components/PlanCard/PlanCard";
import { getPlanCardDetailsId } from "@/components/PlanCard/plan-card-details-id";
import {
  mockAnnualPlan,
  mockBenefits,
  mockMarketingAnnualPlan,
  mockMarketingMonthlyPlan,
  mockMarketingPrintPlan,
  mockMonthlyPlan,
  mockSubscribedPlan,
} from "@/components/PlanCard/PlanCard.mocks";

describe("PlanCard", () => {
  it("renders the plan name", () => {
    render(<PlanCard plan={mockAnnualPlan} pricingSlot={null} />);

    expect(screen.getByText("NRPLUS Digital Annual")).toBeInTheDocument();
  });

  it("renders the pricingSlot when provided", () => {
    render(
      <PlanCard plan={mockAnnualPlan} pricingSlot={<span>$.77/week</span>} />,
    );

    expect(screen.getByText("$.77/week")).toBeInTheDocument();
  });

  it("renders benefits when provided", () => {
    render(<PlanCard plan={mockAnnualPlan} pricingSlot={null} />);

    for (const benefit of mockBenefits) {
      expect(screen.getByText(benefit)).toBeInTheDocument();
    }
  });

  it("does not render benefits when not provided", () => {
    render(
      <PlanCard
        plan={{ id: "basic", name: "NRPLUS Digital Monthly" }}
        pricingSlot={null}
      />,
    );

    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("renders a visible border on the card", () => {
    const { container } = render(
      <PlanCard plan={mockAnnualPlan} pricingSlot={null} />,
    );

    expect(container.firstElementChild).toHaveClass(
      "border-[length:var(--border-width-thin)]",
      "rounded-base",
      "border-border-base-primary",
    );
  });

  it("renders a selected border color when selected", () => {
    const { container } = render(
      <PlanCard plan={mockAnnualPlan} selected pricingSlot={null} />,
    );

    expect(container.firstElementChild).toHaveClass(
      "border-border-base-tertiary",
    );
  });

  it("renders the circular indicator in an unselected state by default", () => {
    render(<PlanCard plan={mockAnnualPlan} pricingSlot={null} />);

    expect(screen.getByTestId("plan-card-indicator")).toHaveAttribute(
      "data-state",
      "unchecked",
    );
  });

  it("renders the circular indicator in a selected state when selected", () => {
    render(<PlanCard plan={mockAnnualPlan} selected pricingSlot={null} />);

    expect(screen.getByTestId("plan-card-indicator")).toHaveAttribute(
      "data-state",
      "checked",
    );
  });

  it("renders a pricingSlot passed for a monthly plan", () => {
    render(
      <PlanCard
        plan={mockMonthlyPlan}
        pricingSlot={<span>Server-rendered price</span>}
      />,
    );

    expect(screen.getByText("Server-rendered price")).toBeInTheDocument();
  });

  it("assigns the details id to the element wrapping pricing and benefits", () => {
    render(
      <PlanCard plan={mockAnnualPlan} pricingSlot={<span>$.77/week</span>} />,
    );

    expect(screen.getByText("$.77/week").closest("div")).toHaveAttribute(
      "id",
      getPlanCardDetailsId(mockAnnualPlan.id),
    );
  });
});

describe("PlanCard already subscribed", () => {
  it("does not render the selection indicator", () => {
    render(
      <PlanCard
        plan={mockSubscribedPlan}
        pricingSlot={<span>$.77/week</span>}
      />,
    );

    expect(screen.queryByTestId("plan-card-indicator")).not.toBeInTheDocument();
  });

  it("renders the Subscribed label instead of the pricing slot", () => {
    render(
      <PlanCard
        plan={mockSubscribedPlan}
        pricingSlot={<span>$.77/week</span>}
      />,
    );

    expect(screen.getByText("Subscribed")).toBeInTheDocument();
    expect(screen.queryByText("$.77/week")).not.toBeInTheDocument();
  });

  it("dims the card to read as visually disabled", () => {
    const { container } = render(
      <PlanCard plan={mockSubscribedPlan} pricingSlot={null} />,
    );

    expect(container.firstElementChild).toHaveClass("opacity-70");
  });
});

describe("PlanCard marketing variant", () => {
  it("renders the plan name and marketing image", () => {
    render(
      <PlanCard
        variant="marketing"
        plan={mockMarketingMonthlyPlan}
        pricingSlot={null}
      />,
    );

    expect(screen.getByText("NRPLUS Digital Monthly")).toBeInTheDocument();
    expect(screen.getByTestId("plan-card-marketing-image")).toBeInTheDocument();
  });

  it("hides the marketing image from the accessibility tree", () => {
    render(
      <PlanCard
        variant="marketing"
        plan={mockMarketingMonthlyPlan}
        pricingSlot={null}
      />,
    );

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("renders the pricingSlot when provided", () => {
    render(
      <PlanCard
        variant="marketing"
        plan={mockMarketingAnnualPlan}
        pricingSlot={<span>$.77/week</span>}
      />,
    );

    expect(screen.getByText("$.77/week")).toBeInTheDocument();
    expect(screen.queryByText("Due today")).not.toBeInTheDocument();
  });

  it("renders the due-today summary when annual plan is selected", () => {
    render(
      <PlanCard
        variant="marketing"
        plan={mockMarketingAnnualPlan}
        selected
        pricingSlot={null}
      />,
    );

    expect(screen.getByText("Due today")).toBeInTheDocument();
    expect(screen.getByText("$40.00")).toBeInTheDocument();
    expect(screen.getByText("Sales tax may apply.")).toBeInTheDocument();
  });

  it("does not render the due-today summary when a non-annual plan is selected", () => {
    render(
      <PlanCard
        variant="marketing"
        plan={mockMarketingPrintPlan}
        selected
        pricingSlot={null}
      />,
    );

    expect(screen.queryByText("Due today")).not.toBeInTheDocument();
  });
});
