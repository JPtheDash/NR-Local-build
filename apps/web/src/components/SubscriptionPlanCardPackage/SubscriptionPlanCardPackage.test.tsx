import { render, screen } from "@/lib/test/test-utils";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { getPlanCardDetailsId } from "@/components/PlanCard/plan-card-details-id";
import {
  mockAnnualPlan,
  mockBenefits,
  mockMarketingAnnualPlan,
  mockMarketingMonthlyPlan,
  mockMarketingPrintPlan,
  mockMonthlyPlan,
  mockPrintPlan,
} from "@/components/PlanCard/PlanCard.mocks";
import { SubscriptionPlanCardPackage } from "@/components/SubscriptionPlanCardPackage/SubscriptionPlanCardPackage";
import type { SubscriptionPlanCardPackagePlan } from "@/components/SubscriptionPlanCardPackage/SubscriptionPlanCardPackage";

const mockPlans: SubscriptionPlanCardPackagePlan[] = [
  mockMonthlyPlan,
  mockAnnualPlan,
  mockPrintPlan,
];

describe("SubscriptionPlanCardPackage", () => {
  it("renders all plan cards", () => {
    render(<SubscriptionPlanCardPackage plans={mockPlans} />);

    expect(screen.getByText("NRPLUS Digital Monthly")).toBeInTheDocument();
    expect(screen.getByText("NRPLUS Digital Annual")).toBeInTheDocument();
    expect(screen.getByText("Print & NRPLUS Digital")).toBeInTheDocument();
  });

  it("renders a radio group with one radio per plan", () => {
    render(<SubscriptionPlanCardPackage plans={mockPlans} />);

    expect(screen.getAllByRole("radio")).toHaveLength(3);
  });

  it("marks the default selected plan as checked", () => {
    render(
      <SubscriptionPlanCardPackage
        plans={mockPlans}
        defaultSelectedPlanId="annual"
      />,
    );

    expect(
      screen.getByRole("radio", { name: "Select NRPLUS Digital Annual" }),
    ).toHaveAttribute("aria-checked", "true");
    expect(
      screen.getByRole("radio", { name: "Select NRPLUS Digital Monthly" }),
    ).toHaveAttribute("aria-checked", "false");
  });

  it("marks no plan as checked when no default is provided", () => {
    render(<SubscriptionPlanCardPackage plans={mockPlans} />);

    for (const radio of screen.getAllByRole("radio")) {
      expect(radio).toHaveAttribute("aria-checked", "false");
    }
  });

  it("selects a plan when clicked", async () => {
    const user = userEvent.setup();
    render(
      <SubscriptionPlanCardPackage
        plans={mockPlans}
        defaultSelectedPlanId="annual"
      />,
    );

    await user.click(
      screen.getByRole("radio", { name: "Select NRPLUS Digital Monthly" }),
    );

    expect(
      screen.getByRole("radio", { name: "Select NRPLUS Digital Monthly" }),
    ).toHaveAttribute("aria-checked", "true");
    expect(
      screen.getByRole("radio", { name: "Select NRPLUS Digital Annual" }),
    ).toHaveAttribute("aria-checked", "false");
  });

  it("calls onPlanSelect with the selected plan id when a plan is clicked", async () => {
    const user = userEvent.setup();
    const onPlanSelect = vi.fn();
    render(
      <SubscriptionPlanCardPackage
        plans={mockPlans}
        defaultSelectedPlanId="annual"
        onPlanSelect={onPlanSelect}
      />,
    );

    await user.click(
      screen.getByRole("radio", { name: "Select NRPLUS Digital Monthly" }),
    );

    expect(onPlanSelect).toHaveBeenCalledExactlyOnceWith("monthly");
  });

  it("describes each radio tile with its plan's pricing and benefits", () => {
    render(
      <SubscriptionPlanCardPackage
        plans={mockPlans}
        defaultSelectedPlanId="annual"
      />,
    );

    expect(
      screen.getByRole("radio", {
        description: (content) => content.includes(mockBenefits[0]),
        name: "Select NRPLUS Digital Annual",
      }),
    ).toHaveAttribute(
      "aria-describedby",
      getPlanCardDetailsId(mockAnnualPlan.id),
    );
  });

  it("disables the radio for an already-subscribed plan", () => {
    render(
      <SubscriptionPlanCardPackage
        plans={[
          { ...mockAnnualPlan, alreadySubscribed: true },
          mockMonthlyPlan,
        ]}
      />,
    );

    expect(
      screen.getByRole("radio", {
        name: "NRPLUS Digital Annual — already subscribed",
      }),
    ).toBeDisabled();
  });

  it("does not select or call onPlanSelect when an already-subscribed plan is clicked", async () => {
    const user = userEvent.setup();
    const onPlanSelect = vi.fn();
    render(
      <SubscriptionPlanCardPackage
        plans={[
          { ...mockAnnualPlan, alreadySubscribed: true },
          mockMonthlyPlan,
        ]}
        onPlanSelect={onPlanSelect}
      />,
    );

    await user.click(
      screen.getByRole("radio", {
        name: "NRPLUS Digital Annual — already subscribed",
      }),
    );

    expect(onPlanSelect).not.toHaveBeenCalled();
    expect(
      screen.getByRole("radio", {
        name: "NRPLUS Digital Annual — already subscribed",
      }),
    ).toHaveAttribute("aria-checked", "false");
  });

  it("still selects an enabled plan alongside an already-subscribed one", async () => {
    const user = userEvent.setup();
    const onPlanSelect = vi.fn();
    render(
      <SubscriptionPlanCardPackage
        plans={[
          { ...mockAnnualPlan, alreadySubscribed: true },
          mockMonthlyPlan,
        ]}
        onPlanSelect={onPlanSelect}
      />,
    );

    await user.click(
      screen.getByRole("radio", { name: "Select NRPLUS Digital Monthly" }),
    );

    expect(onPlanSelect).toHaveBeenCalledExactlyOnceWith("monthly");
  });

  it("renders marketing plan cards with images when marketing is enabled", () => {
    render(
      <SubscriptionPlanCardPackage
        marketing
        plans={[
          mockMarketingMonthlyPlan,
          mockMarketingAnnualPlan,
          mockMarketingPrintPlan,
        ]}
        defaultSelectedPlanId="annual"
      />,
    );

    expect(screen.getAllByTestId("plan-card-marketing-image")).not.toHaveLength(
      0,
    );
    expect(screen.getByText("Due today")).toBeInTheDocument();
  });
});
