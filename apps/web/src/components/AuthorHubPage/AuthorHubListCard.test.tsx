import { describe, expect, it } from "vitest";

import { AuthorHubListCard } from "@/components/AuthorHubPage/AuthorHubListCard";
import { FollowsProvider } from "@/components/FollowsProvider/FollowsProvider";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";
import { fulfilledFollowState } from "@/lib/test/follow-state";
import { render, screen } from "@/lib/test/test-utils";

const renderCard = (shortBio?: string) => {
  render(
    <FollowsProvider statePromise={fulfilledFollowState(EMPTY_FOLLOW_STATE)}>
      <AuthorHubListCard
        authorId="person-1"
        name="Jane Smith"
        href="/authors/jane-smith"
        firstName="Jane"
        lastName="Smith"
        shortBio={shortBio}
      />
    </FollowsProvider>,
  );
};

describe("AuthorHubListCard", () => {
  it("links the author name to their bio page", () => {
    renderCard();

    expect(screen.getByRole("link", { name: "Jane Smith" })).toHaveAttribute(
      "href",
      "/authors/jane-smith",
    );
  });

  it("shows the eyebrow and short bio", () => {
    renderCard("Jane Smith writes for National Review.");

    expect(screen.getByText("About the Author")).toBeInTheDocument();
    expect(
      screen.getByText("Jane Smith writes for National Review."),
    ).toBeInTheDocument();
  });

  it("hides the decorative avatar from assistive technology", () => {
    renderCard();

    expect(screen.getByText("JS").parentElement).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("renders a follow control for the author", async () => {
    renderCard();

    expect(
      await screen.findByRole("switch", { name: "Follow Jane Smith" }),
    ).toBeInTheDocument();
  });
});
