import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";

import { FeedShell } from "@/components/FeedPage/FeedShell";
import type { FeedShellProps } from "@/components/FeedPage/FeedShell";
import { FollowsProvider } from "@/components/FollowsProvider/FollowsProvider";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";
import { fulfilledFollowState } from "@/lib/test/follow-state";
import { render, screen } from "@/lib/test/test-utils";

const config = {
  title: "{{greeting}}, {{firstName}}",
  subtitle: "Stories picked for you.",
  storiesHeading: "Stories",
  recommendedTopicsHeading: "Recommended Topics",
  recommendedAuthorsHeading: "Recommended Authors",
  recommendedTagsHeading: "Recommended Tags",
} as const;

const recommendationsPromise = Promise.resolve({
  topics: [
    { targetType: "topic" as const, targetId: "topic-1", title: "Politics" },
  ],
  authors: [
    {
      targetType: "author" as const,
      targetId: "person-1",
      title: "Jack Crowe",
    },
  ],
  tags: [{ targetType: "tag" as const, targetId: "iran", title: "Iran War" }],
});

function renderShell(
  overrides: Partial<FeedShellProps> = {},
  children: ReactNode = <div>Panel content</div>,
) {
  render(
    <FollowsProvider statePromise={fulfilledFollowState(EMPTY_FOLLOW_STATE)}>
      <FeedShell
        config={config}
        activeTab="feed"
        firstName="Josh"
        recommendationsPromise={recommendationsPromise}
        {...overrides}
      >
        {children}
      </FeedShell>
    </FollowsProvider>,
  );
}

describe("FeedShell", () => {
  it("renders the personalized greeting title and subtitle", () => {
    renderShell();
    expect(
      screen.getByRole("heading", { level: 1, name: /Good .*, Josh/ }),
    ).toBeInTheDocument();
    expect(screen.getByText("Stories picked for you.")).toBeInTheDocument();
  });

  it("renders a section link per tab pointing at its route", () => {
    renderShell();
    expect(screen.getByRole("link", { name: "Your Feed" })).toHaveAttribute(
      "href",
      "/me/feed",
    );
    expect(screen.getByRole("link", { name: "The Latest" })).toHaveAttribute(
      "href",
      "/me/latest",
    );
    expect(
      screen.getByRole("link", { name: "Manage Following" }),
    ).toHaveAttribute("href", "/me/manage");
  });

  it("marks the active tab with aria-current", () => {
    renderShell({ activeTab: "latest" });
    expect(screen.getByRole("link", { name: "The Latest" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Your Feed" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("renders the routed tab content as its children", () => {
    renderShell({}, <div>Latest list</div>);
    expect(screen.getByText("Latest list")).toBeInTheDocument();
  });

  it("shows the recommendation modules on a feed tab", async () => {
    renderShell();
    expect(await screen.findByText("Recommended Topics")).toBeInTheDocument();
    expect(screen.getByText("Recommended Authors")).toBeInTheDocument();
    expect(screen.getByText("Recommended Tags")).toBeInTheDocument();
  });

  it("hides the recommendation modules on Manage Following", () => {
    renderShell({ activeTab: "manage" });
    expect(screen.queryByText("Recommended Topics")).not.toBeInTheDocument();
    expect(screen.queryByText("Recommended Authors")).not.toBeInTheDocument();
  });

  it("links the Manage Feed shortcut to Manage Following", async () => {
    renderShell();
    expect(
      await screen.findByRole("link", { name: "Manage Feed" }),
    ).toHaveAttribute("href", "/me/manage");
  });
});
