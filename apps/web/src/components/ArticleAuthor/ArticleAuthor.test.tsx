import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { ArticleAuthorBio } from "@/components/ArticleAuthor/ArticleAuthor";
import { ArticleAuthor } from "@/components/ArticleAuthor/ArticleAuthor";
import { FollowsProvider } from "@/components/FollowsProvider/FollowsProvider";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";
import type { FollowState } from "@/lib/follows/types";
import { clerkMockState } from "@/lib/test/clerk-mock";
import { fulfilledFollowState } from "@/lib/test/follow-state";
import { render, screen } from "@/lib/test/test-utils";

const sampleBio: ArticleAuthorBio = [
  {
    _type: "block",
    _key: "bio-1",
    style: "normal",
    children: [
      {
        _type: "span",
        _key: "bio-1-span",
        text: "A short bio about the author.",
      },
    ],
  },
];

function renderAuthor(
  props: Partial<Parameters<typeof ArticleAuthor>[0]> = {},
  state: FollowState = EMPTY_FOLLOW_STATE,
) {
  render(
    <FollowsProvider statePromise={fulfilledFollowState(state)}>
      <ArticleAuthor
        href="/author/jane-doe"
        name="Jane Doe"
        firstName="Jane"
        lastName="Doe"
        id="person-1"
        {...props}
      />
    </FollowsProvider>,
  );
}

describe("ArticleAuthor", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders the About the Author heading", () => {
    renderAuthor();

    expect(screen.getByText("About the Author")).toBeInTheDocument();
  });

  it("renders the author name as a link to the author page", () => {
    renderAuthor();

    expect(screen.getByRole("link", { name: "Jane Doe" })).toHaveAttribute(
      "href",
      "/author/jane-doe",
    );
  });

  it("renders the bio when provided", () => {
    renderAuthor({ bio: sampleBio });

    expect(
      screen.getByText("A short bio about the author."),
    ).toBeInTheDocument();
  });

  it("does not render a bio when omitted", () => {
    renderAuthor();

    expect(
      screen.queryByText("A short bio about the author."),
    ).not.toBeInTheDocument();
  });

  it("renders a Follow button by default", async () => {
    renderAuthor();

    expect(
      await screen.findByRole("button", { name: "Follow Jane Doe" }),
    ).toHaveTextContent("Follow");
  });

  it("renders the following state when the author is already followed", async () => {
    renderAuthor({}, { ...EMPTY_FOLLOW_STATE, authors: ["person-1"] });

    const button = await screen.findByRole("button", {
      name: "Unfollow Jane Doe",
    });
    expect(button).toHaveTextContent("Following");
    expect(button).toHaveAttribute("aria-pressed", "true");
  });

  it("toggles to Following when clicked", async () => {
    clerkMockState.isSignedIn = true;
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          Response.json(
            { ...EMPTY_FOLLOW_STATE, authors: ["person-1"] },
            { status: 200 },
          ),
        ),
    );

    renderAuthor();
    const user = userEvent.setup();
    await user.click(
      await screen.findByRole("button", { name: "Follow Jane Doe" }),
    );

    const toggle = await screen.findByRole("button", {
      name: "Unfollow Jane Doe",
    });
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(toggle).toHaveTextContent("Following");
  });

  it("toggles back to Follow on a second click", async () => {
    clerkMockState.isSignedIn = true;
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(
          Response.json(
            { ...EMPTY_FOLLOW_STATE, authors: ["person-1"] },
            { status: 200 },
          ),
        )
        .mockResolvedValueOnce(
          Response.json(EMPTY_FOLLOW_STATE, { status: 200 }),
        ),
    );

    renderAuthor();
    const user = userEvent.setup();
    await user.click(
      await screen.findByRole("button", { name: "Follow Jane Doe" }),
    );
    await user.click(
      await screen.findByRole("button", { name: "Unfollow Jane Doe" }),
    );

    const toggle = await screen.findByRole("button", {
      name: "Follow Jane Doe",
    });
    expect(toggle).toHaveAttribute("aria-pressed", "false");
  });

  it("redirects anonymous users to sign-in instead of posting", async () => {
    clerkMockState.isSignedIn = false;
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    renderAuthor();
    const user = userEvent.setup();
    await user.click(
      await screen.findByRole("button", { name: "Follow Jane Doe" }),
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });
});
