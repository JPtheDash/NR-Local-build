import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ArticleTags } from "@/components/ArticleTags/ArticleTags";
import type { ArticleTagsItem } from "@/components/ArticleTags/ArticleTags";
import { FollowsProvider } from "@/components/FollowsProvider/FollowsProvider";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";
import { clerkMockState } from "@/lib/test/clerk-mock";
import { fulfilledFollowState } from "@/lib/test/follow-state";
import { render, screen } from "@/lib/test/test-utils";

const tags: ArticleTagsItem[] = [
  { id: "policy", label: "Policy", href: "/tags/policy" },
  { id: "democracy", label: "Democracy", href: "/tags/democracy" },
];

describe("ArticleTags", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders the heading", () => {
    render(<ArticleTags tags={tags} />);

    expect(
      screen.getByRole("heading", { name: "Featured Tags" }),
    ).toBeInTheDocument();
  });

  it("renders a tag link for each item", () => {
    render(<ArticleTags tags={tags} />);

    expect(screen.getByRole("link", { name: "Policy" })).toHaveAttribute(
      "href",
      "/tags/policy",
    );
    expect(screen.getByRole("link", { name: "Democracy" })).toHaveAttribute(
      "href",
      "/tags/democracy",
    );
  });

  it("renders a tag label as text when its href is undefined", () => {
    render(
      <ArticleTags
        tags={[{ id: "unlinked", label: "Unlinked", href: undefined }]}
      />,
    );

    expect(screen.getByText("Unlinked")).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Unlinked" }),
    ).not.toBeInTheDocument();
  });

  it("renders a favorite toggle for each tag", () => {
    render(<ArticleTags tags={tags} />);

    expect(
      screen.getByRole("button", { name: "Add Policy to favorites" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Add Democracy to favorites" }),
    ).toBeInTheDocument();
  });

  it("toggles only the clicked tag's favorite state", async () => {
    clerkMockState.isSignedIn = true;
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          Response.json(
            { ...EMPTY_FOLLOW_STATE, tags: ["policy"] },
            { status: 200 },
          ),
        ),
    );
    const user = userEvent.setup();
    render(
      <FollowsProvider statePromise={fulfilledFollowState(EMPTY_FOLLOW_STATE)}>
        <ArticleTags tags={tags} />
      </FollowsProvider>,
    );

    await user.click(
      await screen.findByRole("button", { name: "Add Policy to favorites" }),
    );

    expect(
      await screen.findByRole("button", {
        name: "Remove Policy from favorites",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Add Democracy to favorites" }),
    ).toBeInTheDocument();
  });

  it("renders the manage following link", () => {
    render(<ArticleTags tags={tags} />);

    expect(
      screen.getByRole("link", { name: "Manage following" }),
    ).toHaveAttribute("href", "/account/following");
  });

  it("positions itself within the parent grid's center column", () => {
    render(<ArticleTags data-testid="article-tags" tags={tags} />);

    expect(screen.getByTestId("article-tags")).toHaveClass(
      "col-span-12",
      "lg:col-span-6",
      "lg:col-start-4",
    );
  });
});
