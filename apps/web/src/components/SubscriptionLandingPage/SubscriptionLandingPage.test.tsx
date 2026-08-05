import { render, screen } from "@/lib/test/test-utils";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { SubscriptionLandingPageContent } from "@/components/SubscriptionLandingPage/SubscriptionLandingPageContent";
import {
  mockGiftPlans,
  mockGroupPlans,
  mockIndividualPlans,
} from "@/components/SubscriptionLandingPage/SubscriptionLandingPage.mocks";
import { navigationMocks } from "@/lib/test/navigation-mock";

const testPlans = {
  individual: mockIndividualPlans,
  group: mockGroupPlans,
  gift: mockGiftPlans,
};

describe("SubscriptionLandingPageContent", () => {
  it("renders the three plan type tabs", () => {
    render(<SubscriptionLandingPageContent plans={testPlans} />);

    expect(screen.getByRole("tab", { name: "Individual" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Group" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Gift" })).toBeInTheDocument();
  });

  it("defaults to the individual tab", () => {
    render(<SubscriptionLandingPageContent plans={testPlans} />);

    expect(screen.getByRole("tab", { name: "Individual" })).toHaveAttribute(
      "data-state",
      "active",
    );
  });

  it("renders the individual plan cards on the default tab", () => {
    render(<SubscriptionLandingPageContent plans={testPlans} />);

    expect(screen.getByText("NRPLUS Digital Monthly")).toBeInTheDocument();
    expect(screen.getByText("NRPLUS Digital Annual")).toBeInTheDocument();
  });

  it("shows the group plans when the group tab is selected", async () => {
    const user = userEvent.setup();
    render(<SubscriptionLandingPageContent plans={testPlans} />);

    await user.click(screen.getByRole("tab", { name: "Group" }));

    expect(screen.getByText("Group Monthly")).toBeInTheDocument();
    expect(screen.getByText("Group Annual")).toBeInTheDocument();
  });

  it("shows the gift plans when the gift tab is selected", async () => {
    const user = userEvent.setup();
    render(<SubscriptionLandingPageContent plans={testPlans} />);

    await user.click(screen.getByRole("tab", { name: "Gift" }));

    expect(screen.getByText("Gift Subscription Monthly")).toBeInTheDocument();
    expect(screen.getByText("Gift Subscription Annual")).toBeInTheDocument();
  });

  it("renders the subscribe CTA button", () => {
    render(<SubscriptionLandingPageContent plans={testPlans} />);

    expect(
      screen.getByRole("button", { name: "Subscribe" }),
    ).toBeInTheDocument();
  });

  it("enables the subscribe button when plans exist", () => {
    render(<SubscriptionLandingPageContent plans={testPlans} />);

    expect(
      screen.getByRole("button", { name: "Subscribe" }),
    ).not.toBeDisabled();
  });

  it("disables the subscribe button when no plans exist for any type", () => {
    render(
      <SubscriptionLandingPageContent
        plans={{ individual: [], group: [], gift: [] }}
        defaultPlanType="individual"
      />,
    );

    expect(screen.getByRole("button", { name: "Subscribe" })).toBeDisabled();
  });

  it("does not render a tab for a plan type with no plans", () => {
    render(
      <SubscriptionLandingPageContent plans={{ ...testPlans, gift: [] }} />,
    );

    expect(screen.getByRole("tab", { name: "Individual" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Group" })).toBeInTheDocument();
    expect(screen.queryByRole("tab", { name: "Gift" })).not.toBeInTheDocument();
  });

  it("falls back to the first plan type with plans when the default type has none", () => {
    render(
      <SubscriptionLandingPageContent
        plans={{ ...testPlans, individual: [] }}
        defaultPlanType="individual"
      />,
    );

    expect(
      screen.queryByRole("tab", { name: "Individual" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Group" })).toHaveAttribute(
      "data-state",
      "active",
    );
    expect(screen.getByText("Group Monthly")).toBeInTheDocument();
  });

  it("hides the tab controls and renders the content directly when only one plan type has plans", () => {
    render(
      <SubscriptionLandingPageContent
        plans={{ ...testPlans, group: [], gift: [] }}
      />,
    );

    expect(screen.queryByRole("tab")).not.toBeInTheDocument();
    expect(screen.getByText("NRPLUS Digital Monthly")).toBeInTheDocument();
  });

  it("shows an error when subscribe is clicked without a plan selected", async () => {
    const user = userEvent.setup();
    render(<SubscriptionLandingPageContent plans={testPlans} />);

    await user.click(screen.getByRole("button", { name: "Subscribe" }));

    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("navigates to checkout when subscribe is clicked with a plan selected", async () => {
    const user = userEvent.setup();
    render(
      <SubscriptionLandingPageContent
        plans={testPlans}
        defaultSelectedPlanId="individual-monthly"
      />,
    );

    await user.click(screen.getByRole("button", { name: "Subscribe" }));

    expect(navigationMocks.push).toHaveBeenCalledWith(
      "/checkout?plan=individual-monthly",
    );
  });

  it("includes the coupon in the checkout URL when the selected plan has one", async () => {
    const user = userEvent.setup();
    const plansWithCoupon = {
      ...testPlans,
      individual: [{ ...mockIndividualPlans[0], couponCode: "SAVE20" }],
    };
    render(
      <SubscriptionLandingPageContent
        plans={plansWithCoupon}
        defaultSelectedPlanId="individual-monthly"
      />,
    );

    await user.click(screen.getByRole("button", { name: "Subscribe" }));

    expect(navigationMocks.push).toHaveBeenCalledWith(
      "/checkout?plan=individual-monthly&coupon=SAVE20",
    );
  });

  it("includes the ref slug in the checkout URL when provided", async () => {
    const user = userEvent.setup();
    render(
      <SubscriptionLandingPageContent
        plans={testPlans}
        defaultSelectedPlanId="individual-monthly"
        slug="summer-promo"
      />,
    );

    await user.click(screen.getByRole("button", { name: "Subscribe" }));

    expect(navigationMocks.push).toHaveBeenCalledWith(
      "/checkout?plan=individual-monthly&ref=summer-promo",
    );
  });

  it("includes the daisy chain id in the checkout URL when provided", async () => {
    const user = userEvent.setup();
    render(
      <SubscriptionLandingPageContent
        plans={testPlans}
        defaultSelectedPlanId="individual-monthly"
        slug="summer-promo"
        daisyChainId="daisy-chain-1"
      />,
    );

    await user.click(screen.getByRole("button", { name: "Subscribe" }));

    expect(navigationMocks.push).toHaveBeenCalledWith(
      "/checkout?plan=individual-monthly&ref=summer-promo&nextId=daisy-chain-1",
    );
  });
});
