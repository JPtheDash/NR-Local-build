import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { CurrentPlanCard } from "@/components/ManageSubscription/CurrentPlanCard";
import { mockManageSubscription } from "@/components/ManageSubscription/ManageSubscription.mocks";
import { render, screen } from "@/lib/test/test-utils";

describe("CurrentPlanCard", () => {
  it("opens the pause subscription modal when Pause Subscription is clicked", async () => {
    const user = userEvent.setup();
    render(
      <CurrentPlanCard currentPlan={mockManageSubscription.currentPlan} />,
    );

    await user.click(
      screen.getByRole("button", { name: "Pause subscription" }),
    );

    expect(
      screen.getByRole("dialog", { name: "Pause your subscription" }),
    ).toBeInTheDocument();
  });
});
