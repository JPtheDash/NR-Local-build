import { describe, expect, it } from "vitest";

import { SubscriptionCancelledConfirmation } from "@/components/SubscriptionCancelledConfirmation/SubscriptionCancelledConfirmation";
import { mockSubscriptionCancelledConfirmation } from "@/components/SubscriptionCancelledConfirmation/SubscriptionCancelledConfirmation.mocks";
import { render, screen } from "@/lib/test/test-utils";

describe("SubscriptionCancelledConfirmation", () => {
  it("renders the heading", () => {
    render(
      <SubscriptionCancelledConfirmation
        {...mockSubscriptionCancelledConfirmation}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Subscription Cancelled" }),
    ).toBeInTheDocument();
  });

  it.each([
    { description: "plan name", text: "Premium Monthly" },
    { description: "access until date", text: "February 15, 2026" },
    { description: "final charge", text: "None" },
    { description: "reactivation note", text: "Available at any time" },
  ])("renders the $description", ({ text }) => {
    render(
      <SubscriptionCancelledConfirmation
        {...mockSubscriptionCancelledConfirmation}
      />,
    );

    expect(screen.getAllByText(text).length).toBeGreaterThan(0);
  });

  it("renders a Back to Dashboard link pointing at backToDashboardHref", () => {
    render(
      <SubscriptionCancelledConfirmation
        {...mockSubscriptionCancelledConfirmation}
      />,
    );

    expect(
      screen.getByRole("link", { name: "Back to Dashboard" }),
    ).toHaveAttribute(
      "href",
      mockSubscriptionCancelledConfirmation.backToDashboardHref,
    );
  });

  it("renders a Reactivate link pointing at reactivateHref", () => {
    render(
      <SubscriptionCancelledConfirmation
        {...mockSubscriptionCancelledConfirmation}
      />,
    );

    expect(screen.getByRole("link", { name: "Reactivate" })).toHaveAttribute(
      "href",
      mockSubscriptionCancelledConfirmation.reactivateHref,
    );
  });
});
