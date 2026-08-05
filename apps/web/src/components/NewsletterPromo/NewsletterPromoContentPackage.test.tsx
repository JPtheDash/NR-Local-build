import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FollowsProvider } from "@/components/FollowsProvider/FollowsProvider";
import { NewsletterPromoContentPackage } from "@/components/NewsletterPromo/NewsletterPromoContentPackage";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";
import type { FollowState } from "@/lib/follows/types";
import { fulfilledFollowState } from "@/lib/test/follow-state";
import { render, screen } from "@/lib/test/test-utils";

const newsletters = [
  { id: "the-week", title: "The Week", frequency: "Weekly" },
  { id: "morning-jolt", title: "The Morning Jolt", frequency: "Daily" },
  { id: "capital-matters", title: "Capital Matters", frequency: "Weekly" },
  { id: "corner", title: "The Corner", frequency: "Daily" },
];

function renderWithFollowState(state: FollowState) {
  return render(
    <FollowsProvider statePromise={fulfilledFollowState(state)}>
      <NewsletterPromoContentPackage
        label="Stay Informed"
        newsletters={newsletters}
      />
    </FollowsProvider>,
  );
}

describe("NewsletterPromoContentPackage", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("captures an anonymous subscription with the typed email", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response(null, { status: 200 }));
    renderWithFollowState(EMPTY_FOLLOW_STATE);

    const user = userEvent.setup();
    await user.type(
      screen.getByLabelText("Email address"),
      "reader@example.com",
    );
    await user.click(screen.getByRole("button", { name: "Subscribe" }));

    expect(
      await screen.findByText("Thank you for subscribing to National Review!"),
    ).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledTimes(3);
    expect(fetchSpy).toHaveBeenCalledWith(
      "/api/newsletter-subscriptions",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          email: "reader@example.com",
          newsletterId: "the-week",
        }),
      }),
    );
  });

  it("renders unsubscribed newsletters, capped to 3", () => {
    renderWithFollowState(EMPTY_FOLLOW_STATE);

    expect(
      screen.getAllByRole("heading", { name: "The Week" }),
    ).not.toHaveLength(0);
    expect(
      screen.getAllByRole("heading", { name: "The Morning Jolt" }),
    ).not.toHaveLength(0);
    expect(
      screen.getAllByRole("heading", { name: "Capital Matters" }),
    ).not.toHaveLength(0);
    expect(
      screen.queryAllByRole("heading", { name: "The Corner" }),
    ).toHaveLength(0);
  });

  it("excludes newsletters the reader is already subscribed to", () => {
    renderWithFollowState({
      ...EMPTY_FOLLOW_STATE,
      newsletters: { "the-week": true },
    });

    expect(screen.queryAllByRole("heading", { name: "The Week" })).toHaveLength(
      0,
    );
    expect(
      screen.getAllByRole("heading", { name: "The Morning Jolt" }),
    ).not.toHaveLength(0);
    expect(
      screen.getAllByRole("heading", { name: "Capital Matters" }),
    ).not.toHaveLength(0);
  });

  it("renders nothing when subscribed to every newsletter", () => {
    const { container } = renderWithFollowState({
      ...EMPTY_FOLLOW_STATE,
      newsletters: {
        "the-week": true,
        "morning-jolt": true,
        "capital-matters": true,
        corner: true,
      },
    });

    expect(container).toBeEmptyDOMElement();
  });
});
