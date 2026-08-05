import { describe, expect, it } from "vitest";

import { FollowsProvider } from "@/components/FollowsProvider/FollowsProvider";
import { TopicListingHeaderDisplay } from "@/components/ListingHeader/TopicListingHeaderDisplay";
import { SignInDialogProvider } from "@/components/SignInDialogProvider/SignInDialogProvider";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";
import { fulfilledFollowState } from "@/lib/test/follow-state";
import { render, screen, within } from "@/lib/test/test-utils";

import { mockL1Topic, mockSubTopics } from "./ListingHeader.mocks";

function renderHeader(selectedId: string, subTopics = mockSubTopics) {
  render(
    <SignInDialogProvider>
      <FollowsProvider statePromise={fulfilledFollowState(EMPTY_FOLLOW_STATE)}>
        <TopicListingHeaderDisplay
          navLabel="Politics & Government topics"
          selectedId={selectedId}
          subTopics={subTopics}
          topic={mockL1Topic}
        />
      </FollowsProvider>
    </SignInDialogProvider>,
  );
}

const navLinkNames = () =>
  within(screen.getByRole("navigation"))
    .getAllByRole("link")
    .map((link) => link.textContent);

describe("TopicListingHeaderDisplay", () => {
  it("lists the L1 topic first, then its L2s in order", () => {
    renderHeader(mockL1Topic.id);

    expect(navLinkNames()).toEqual([
      "Politics & Government",
      "White House",
      "Congress",
      "State & Local",
      "Political Parties & Ideology",
      "Investigations & Oversight",
    ]);
  });

  it("shows the L1 topic in the main area and marks only it in the menu", () => {
    renderHeader(mockL1Topic.id);

    expect(
      screen.getByRole("heading", { level: 1, name: "Politics & Government" }),
    ).toBeInTheDocument();
    expect(screen.getByText(mockL1Topic.description ?? "")).toBeInTheDocument();

    const current = within(screen.getByRole("navigation")).getAllByRole(
      "link",
      { current: "page" },
    );
    expect(current).toHaveLength(1);
    expect(current[0]).toHaveTextContent("Politics & Government");
  });

  it("moves the heading, description, follow target and menu mark together when an L2 is selected", () => {
    renderHeader("topic-congress");

    expect(
      screen.getByRole("heading", { level: 1, name: "Congress" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Politics & Government" }),
    ).not.toBeInTheDocument();

    expect(
      screen.getByText(
        "Floor votes, committee fights, and the appropriations calendar.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(mockL1Topic.description ?? ""),
    ).not.toBeInTheDocument();

    expect(screen.getByRole("switch")).toHaveAccessibleName(/Congress/);

    const current = within(screen.getByRole("navigation")).getAllByRole(
      "link",
      { current: "page" },
    );
    expect(current).toHaveLength(1);
    expect(current[0]).toHaveTextContent("Congress");
  });

  it("points each menu entry at that topic's own URL", () => {
    renderHeader(mockL1Topic.id);

    expect(
      screen.getByRole("link", { name: "Politics & Government" }),
    ).toHaveAttribute("href", "/topic/politics-government");
    expect(screen.getByRole("link", { name: "Congress" })).toHaveAttribute(
      "href",
      "/topic/politics-government/congress",
    );
  });

  it("renders no sub-navigation when the L1 topic has no L2 children", () => {
    renderHeader(mockL1Topic.id, []);

    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });

  it("omits the description when the selected topic has none", () => {
    renderHeader("topic-state-local");

    expect(
      screen.getByRole("heading", { level: 1, name: "State & Local" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(mockL1Topic.description ?? ""),
    ).not.toBeInTheDocument();
  });
});
