import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ManageFollowing } from "@/components/ManageFollowing/ManageFollowing";
import { FollowsProvider } from "@/components/FollowsProvider/FollowsProvider";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";
import type { FollowState } from "@/lib/follows/types";
import { clerkMockState } from "@/lib/test/clerk-mock";
import { fulfilledFollowState } from "@/lib/test/follow-state";
import { render, screen, waitFor } from "@/lib/test/test-utils";

const details = {
  topics: [
    { targetType: "topic", targetId: "topic-tech", title: "Technology" },
  ],
  authors: [
    { targetType: "author", targetId: "person-1", title: "Jack Crowe" },
  ],
  tags: [{ targetType: "tag", targetId: "iran-war", title: "Iran War" }],
};

const followedState: FollowState = {
  ...EMPTY_FOLLOW_STATE,
  topics: ["topic-tech"],
  authors: ["person-1"],
  tags: ["iran-war"],
};

function stubDetailsFetch(response: () => Promise<Response>) {
  vi.stubGlobal(
    "fetch",
    vi.fn((input: unknown) => {
      if (typeof input === "string" && input === "/api/me/follows/details") {
        return response();
      }
      // The follows POST resolves with the topic removed, matching the
      // unfollow the test performs.
      return Promise.resolve(Response.json({ ...followedState, topics: [] }));
    }),
  );
}

function renderManageFollowing(state: FollowState = followedState) {
  render(
    <FollowsProvider statePromise={fulfilledFollowState(state)}>
      <ManageFollowing />
    </FollowsProvider>,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("ManageFollowing", () => {
  it("renders followed pills for each section", async () => {
    stubDetailsFetch(() => Promise.resolve(Response.json(details)));
    renderManageFollowing();

    expect(await screen.findByText("Technology")).toBeInTheDocument();
    expect(screen.getByText("Jack Crowe")).toBeInTheDocument();
    expect(screen.getByText("Iran War")).toBeInTheDocument();
    expect(screen.getByText("Followed Topics")).toBeInTheDocument();
    expect(screen.getByText("Followed Authors")).toBeInTheDocument();
    expect(screen.getByText("Followed Tags")).toBeInTheDocument();
  });

  it("removes a pill optimistically on unfollow", async () => {
    clerkMockState.isSignedIn = true;
    stubDetailsFetch(() => Promise.resolve(Response.json(details)));
    renderManageFollowing();
    const user = userEvent.setup();

    await user.click(
      await screen.findByRole("button", { name: "Unfollow Technology" }),
    );

    await waitFor(() => {
      expect(screen.queryByText("Technology")).not.toBeInTheDocument();
    });
  });

  it("shows the empty message after unfollowing the last pill", async () => {
    clerkMockState.isSignedIn = true;
    stubDetailsFetch(() => Promise.resolve(Response.json(details)));
    renderManageFollowing();
    const user = userEvent.setup();

    await user.click(
      await screen.findByRole("button", { name: "Unfollow Technology" }),
    );

    expect(
      await screen.findByText("You aren't following any topics yet."),
    ).toBeInTheDocument();
  });

  it("shows empty messages for sections with no follows", async () => {
    stubDetailsFetch(() =>
      Promise.resolve(Response.json({ topics: [], authors: [], tags: [] })),
    );
    renderManageFollowing(EMPTY_FOLLOW_STATE);

    expect(
      await screen.findByText("You aren't following any topics yet."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("You aren't following any authors yet."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("You aren't following any tags yet."),
    ).toBeInTheDocument();
  });

  it("offers a retry after a failed load", async () => {
    stubDetailsFetch(() => Promise.resolve(Response.json({}, { status: 500 })));
    renderManageFollowing();

    expect(
      await screen.findByText(
        "Something went wrong loading your follows. Please try again.",
      ),
    ).toBeInTheDocument();

    stubDetailsFetch(() => Promise.resolve(Response.json(details)));
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Retry" }));

    expect(await screen.findByText("Technology")).toBeInTheDocument();
  });
});
