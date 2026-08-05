import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { SubscriptionOfferCard } from "@/components/SubscriptionOfferCard/SubscriptionOfferCard";

describe("SubscriptionOfferCard", () => {
  it("renders the plan name", () => {
    render(
      <SubscriptionOfferCard
        name="The Archive"
        headline="Add $2 to your plan"
      />,
    );

    expect(screen.getByText("The Archive")).toBeInTheDocument();
  });

  it("renders the headline", () => {
    render(
      <SubscriptionOfferCard
        name="The Archive"
        headline="Add $2 to your plan"
      />,
    );

    expect(screen.getByText("Add $2 to your plan")).toBeInTheDocument();
  });

  it("renders benefits", () => {
    render(
      <SubscriptionOfferCard
        name="The Archive"
        headline="Add $2 to your plan"
        benefits={["List item copy lorem ipsum"]}
      />,
    );

    expect(screen.getByText("List item copy lorem ipsum")).toBeInTheDocument();
  });

  it("renders every item when there are multiple benefits", () => {
    render(
      <SubscriptionOfferCard
        name="The Archive"
        headline="Add $2 to your plan"
        benefits={["Unlimited digital access", "Ad-free reading"]}
      />,
    );

    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("Unlimited digital access")).toBeInTheDocument();
    expect(screen.getByText("Ad-free reading")).toBeInTheDocument();
  });

  it("does not render a benefits list when benefits is an empty array", () => {
    render(
      <SubscriptionOfferCard
        name="The Archive"
        headline="Add $2 to your plan"
        benefits={[]}
      />,
    );

    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("does not render a benefits list when benefits is omitted", () => {
    render(
      <SubscriptionOfferCard
        name="The Archive"
        headline="Add $2 to your plan"
      />,
    );

    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("renders a badge when provided", () => {
    render(
      <SubscriptionOfferCard
        name="The Archive"
        headline="Add $2 to your plan"
        badge="Best Deal"
      />,
    );

    expect(screen.getByText("Best Deal")).toBeInTheDocument();
  });

  it("does not render a badge when omitted", () => {
    render(
      <SubscriptionOfferCard
        name="The Archive"
        headline="Add $2 to your plan"
      />,
    );

    expect(screen.queryByText("Best Deal")).not.toBeInTheDocument();
  });

  it("shows the selection indicator as checked when selected", () => {
    render(
      <SubscriptionOfferCard
        name="The Archive"
        headline="Add $2 to your plan"
        selected
      />,
    );

    expect(
      screen.getByTestId("subscription-offer-card-indicator"),
    ).toBeChecked();
  });

  it("shows the selection indicator as unchecked by default", () => {
    render(
      <SubscriptionOfferCard
        name="The Archive"
        headline="Add $2 to your plan"
      />,
    );

    expect(
      screen.getByTestId("subscription-offer-card-indicator"),
    ).not.toBeChecked();
  });
});
