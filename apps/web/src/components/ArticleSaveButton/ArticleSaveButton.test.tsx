import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ArticleSaveButton } from "@/components/ArticleSaveButton/ArticleSaveButton";
import { FollowsProvider } from "@/components/FollowsProvider/FollowsProvider";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";
import type { FollowState } from "@/lib/follows/types";
import { clerkMockState } from "@/lib/test/clerk-mock";
import { fulfilledFollowState } from "@/lib/test/follow-state";
import { render, screen } from "@/lib/test/test-utils";

const savedState: FollowState = {
  ...EMPTY_FOLLOW_STATE,
  articles: ["article-1"],
};

function renderButton(
  state: FollowState = EMPTY_FOLLOW_STATE,
  variant: "list" | "toolbar" = "list",
) {
  render(
    <FollowsProvider statePromise={fulfilledFollowState(state)}>
      <ArticleSaveButton
        articleId="article-1"
        title="A Great Article"
        variant={variant}
      />
    </FollowsProvider>,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("ArticleSaveButton", () => {
  it("offers a save action when the article is not saved", async () => {
    renderButton();
    expect(
      await screen.findByRole("button", { name: "Save A Great Article" }),
    ).toHaveAttribute("aria-pressed", "false");
  });

  it("offers an unsave action when the article is already saved", async () => {
    renderButton(savedState);
    expect(
      await screen.findByRole("button", {
        name: "Remove A Great Article from saved articles",
      }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("toggles to saved optimistically on click", async () => {
    clerkMockState.isSignedIn = true;
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve(Response.json(savedState))),
    );
    renderButton(EMPTY_FOLLOW_STATE, "toolbar");
    const user = userEvent.setup();

    await user.click(
      await screen.findByRole("button", { name: "Save A Great Article" }),
    );

    expect(
      await screen.findByRole("button", {
        name: "Remove A Great Article from saved articles",
      }),
    ).toHaveAttribute("aria-pressed", "true");
  });
});
