import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ExpandableArticleListCard } from "@/components/ExpandableArticleListCard/ExpandableArticleListCard";
import type { ExpandArticleBodyAction } from "@/components/ExpandableArticleListCard/ExpandableArticleListCard";
import { FollowsProvider } from "@/components/FollowsProvider/FollowsProvider";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";
import { fulfilledFollowState } from "@/lib/test/follow-state";
import { render, screen } from "@/lib/test/test-utils";

const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();

function renderCard(expandAction: ExpandArticleBodyAction) {
  render(
    <FollowsProvider statePromise={fulfilledFollowState(EMPTY_FOLLOW_STATE)}>
      <ExpandableArticleListCard
        articleId="article-1"
        title="OPEC: UAExit"
        href="/the-corner/opec-uaexit"
        eyebrow="NR Plus"
        excerpt="Giving only a week's notice, the UAE will be quitting OPEC."
        authors={[
          {
            _id: "person-1",
            name: "Andrew Stuttaford",
            href: "/authors/andrew-stuttaford",
          },
        ]}
        publishedAt={twoHoursAgo}
        expandAction={expandAction}
      />
    </FollowsProvider>,
  );
}

describe("ExpandableArticleListCard", () => {
  it("links the title to the article page", () => {
    renderCard(vi.fn().mockResolvedValue(<p>Body</p>));
    expect(screen.getByRole("link", { name: "OPEC: UAExit" })).toHaveAttribute(
      "href",
      "/the-corner/opec-uaexit",
    );
  });

  it("loads the body on Expand and collapses again on View Less", async () => {
    const user = userEvent.setup();
    const expandAction = vi
      .fn()
      .mockResolvedValue(<p>The full article body.</p>);
    renderCard(expandAction);

    expect(
      screen.queryByText("The full article body."),
    ).not.toBeInTheDocument();

    await user.click(screen.getAllByRole("button", { name: "Expand" })[0]);

    expect(await screen.findByText("The full article body.")).toBeVisible();
    expect(expandAction).toHaveBeenCalledExactlyOnceWith("article-1");

    await user.click(screen.getAllByRole("button", { name: "View Less" })[0]);
    expect(
      screen.queryByText("The full article body."),
    ).not.toBeInTheDocument();

    // Re-expanding reuses the cached body instead of refetching.
    await user.click(screen.getAllByRole("button", { name: "Expand" })[0]);
    expect(await screen.findByText("The full article body.")).toBeVisible();
    expect(expandAction).toHaveBeenCalledTimes(1);
  });

  it("keeps one toggle whose aria-expanded flips and whose target always resolves", async () => {
    const user = userEvent.setup();
    renderCard(vi.fn().mockResolvedValue(<p>The full article body.</p>));

    const toggle = screen.getAllByRole("button", { name: "Expand" })[0];
    const body = screen.getByTestId("expandable-article-body");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveAttribute("aria-controls", body.id);
    expect(body).not.toBeVisible();

    await user.click(toggle);
    await screen.findByText("The full article body.");

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(toggle).toHaveAccessibleName("View Less");
    expect(body).toBeVisible();
  });

  it("shows a retry notice when the expansion fails", async () => {
    const user = userEvent.setup();
    const expandAction = vi
      .fn()
      .mockRejectedValueOnce(new Error("boom"))
      .mockResolvedValueOnce(<p>The full article body.</p>);
    renderCard(expandAction);

    await user.click(screen.getAllByRole("button", { name: "Expand" })[0]);

    const alerts = await screen.findAllByRole("alert");
    expect(alerts[0]).toHaveTextContent("The full story couldn't be loaded.");

    await user.click(screen.getAllByRole("button", { name: "Try Again" })[0]);
    expect(await screen.findByText("The full article body.")).toBeVisible();
  });

  it("treats an empty response as a failure", async () => {
    const user = userEvent.setup();
    renderCard(vi.fn().mockResolvedValue(null));

    await user.click(screen.getAllByRole("button", { name: "Expand" })[0]);

    expect(await screen.findAllByRole("alert")).not.toHaveLength(0);
  });
});
