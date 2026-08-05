import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FollowsProvider } from "@/components/FollowsProvider/FollowsProvider";
import { Tag } from "@/components/Tag/Tag";
import type { TagProps } from "@/components/Tag/Tag";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";
import type { FollowState } from "@/lib/follows/types";
import { clerkMockState } from "@/lib/test/clerk-mock";
import { fulfilledFollowState } from "@/lib/test/follow-state";
import { render, screen } from "@/lib/test/test-utils";

// A pre-fulfilled thenable lets use() unwrap the streamed state
// synchronously, so tests never sit on the Suspense fallback.
function renderFollowableTag(
  props: Partial<TagProps> = {},
  state: FollowState = EMPTY_FOLLOW_STATE,
) {
  render(
    <FollowsProvider statePromise={fulfilledFollowState(state)}>
      <Tag
        href="/tags/policy"
        id="tag-1"
        label="Policy"
        showFavoriteToggle
        targetType="tag"
        {...props}
      />
    </FollowsProvider>,
  );
}

describe("Tag", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders the label as a link to the given href", () => {
    render(<Tag href="/tags/policy" label="Policy" targetType="tag" />);

    const link = screen.getByRole("link", { name: "Policy" });
    expect(link).toHaveAttribute("href", "/tags/policy");
  });

  it("renders the label as text when href is undefined", () => {
    render(<Tag href={undefined} label="Policy" targetType="tag" />);

    expect(screen.getByText("Policy")).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Policy" }),
    ).not.toBeInTheDocument();
  });

  it("renders a trailing arrow when linked, even if not favorited", () => {
    render(<Tag href="/tags/policy" label="Policy" targetType="tag" />);

    expect(screen.getByTestId("tag-arrow")).toBeInTheDocument();
  });

  it("does not render a trailing arrow when href is undefined and not favorited", () => {
    render(<Tag href={undefined} label="Policy" targetType="tag" />);

    expect(screen.queryByTestId("tag-arrow")).not.toBeInTheDocument();
  });

  it("does not render a favorite toggle by default", () => {
    render(
      <Tag href="/tags/policy" id="tag-1" label="Policy" targetType="tag" />,
    );

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("does not render a favorite toggle without a tag id", () => {
    render(
      <Tag
        href="/tags/policy"
        label="Policy"
        showFavoriteToggle
        targetType="tag"
      />,
    );

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("renders an unfavorited toggle when the tag is not followed", () => {
    renderFollowableTag();

    const toggle = screen.getByRole("button", {
      name: "Add Policy to favorites",
    });
    expect(toggle).toHaveAttribute("aria-pressed", "false");
  });

  it("renders a favorited toggle when the tag is followed", () => {
    renderFollowableTag({}, { ...EMPTY_FOLLOW_STATE, tags: ["tag-1"] });

    const toggle = screen.getByRole("button", {
      name: "Remove Policy from favorites",
    });
    expect(toggle).toHaveAttribute("aria-pressed", "true");
  });

  it("favorites the tag on click", async () => {
    clerkMockState.isSignedIn = true;
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          Response.json(
            { ...EMPTY_FOLLOW_STATE, tags: ["tag-1"] },
            { status: 200 },
          ),
        ),
    );
    const user = userEvent.setup();
    renderFollowableTag();

    await user.click(
      screen.getByRole("button", { name: "Add Policy to favorites" }),
    );

    const toggle = await screen.findByRole("button", {
      name: "Remove Policy from favorites",
    });
    expect(toggle).toHaveAttribute("aria-pressed", "true");
  });

  it("unfavorites the tag on a second click", async () => {
    clerkMockState.isSignedIn = true;
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(
          Response.json(
            { ...EMPTY_FOLLOW_STATE, tags: ["tag-1"] },
            { status: 200 },
          ),
        )
        .mockResolvedValueOnce(
          Response.json(EMPTY_FOLLOW_STATE, { status: 200 }),
        ),
    );
    const user = userEvent.setup();
    renderFollowableTag();

    await user.click(
      screen.getByRole("button", { name: "Add Policy to favorites" }),
    );
    await user.click(
      await screen.findByRole("button", {
        name: "Remove Policy from favorites",
      }),
    );

    const toggle = await screen.findByRole("button", {
      name: "Add Policy to favorites",
    });
    expect(toggle).toHaveAttribute("aria-pressed", "false");
  });

  it("does not render a trailing arrow when favorited but not linked", () => {
    renderFollowableTag(
      { href: undefined },
      { ...EMPTY_FOLLOW_STATE, tags: ["tag-1"] },
    );

    expect(screen.queryByTestId("tag-arrow")).not.toBeInTheDocument();
  });

  it("renders a trailing arrow when favorited and linked", () => {
    renderFollowableTag({}, { ...EMPTY_FOLLOW_STATE, tags: ["tag-1"] });

    expect(screen.getByTestId("tag-arrow")).toBeInTheDocument();
  });

  it("does not add a divider border on the label when there is no favorite toggle", () => {
    render(<Tag href="/tags/policy" label="Policy" targetType="tag" />);

    expect(screen.getByRole("link", { name: "Policy" })).not.toHaveClass(
      "border-l",
    );
  });

  it("adds a divider border between the favorite toggle and the label", () => {
    renderFollowableTag();

    expect(screen.getByRole("link", { name: "Policy" })).toHaveClass(
      "border-l",
    );
  });

  it("follows the given targetType", () => {
    renderFollowableTag(
      { id: "topic-1", targetType: "topic" },
      { ...EMPTY_FOLLOW_STATE, topics: ["topic-1"] },
    );

    const toggle = screen.getByRole("button", {
      name: "Remove Policy from favorites",
    });
    expect(toggle).toHaveAttribute("aria-pressed", "true");
  });

  it("merges className onto the pill", () => {
    render(
      <Tag
        className="mt-4"
        href="/tags/policy"
        label="Policy"
        targetType="tag"
      />,
    );

    expect(screen.getByTestId("tag")).toHaveClass("mt-4");
  });
});
