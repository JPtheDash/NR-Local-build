import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { AuthorHeader } from "@/components/AuthorHeader/AuthorHeader";
import { FollowsProvider } from "@/components/FollowsProvider/FollowsProvider";
import { SignInDialogProvider } from "@/components/SignInDialogProvider/SignInDialogProvider";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";
import { fulfilledFollowState } from "@/lib/test/follow-state";
import { render, screen } from "@/lib/test/test-utils";

import {
  mockFullBio,
  mockSections,
  mockShortBio,
  mockSocialLinks,
} from "./AuthorHeader.mocks";

function renderHeader(bio?: typeof mockFullBio) {
  render(
    <SignInDialogProvider>
      <FollowsProvider statePromise={fulfilledFollowState(EMPTY_FOLLOW_STATE)}>
        <AuthorHeader
          authorId="person-1"
          name="Charles C. W. Cooke"
          shortBio={mockShortBio}
          bio={bio}
          socialLinks={mockSocialLinks}
          sections={mockSections}
        />
      </FollowsProvider>
    </SignInDialogProvider>,
  );
}

describe("AuthorHeader", () => {
  it("renders the author name as the page heading", () => {
    renderHeader();
    expect(
      screen.getByRole("heading", { level: 1, name: "Charles C. W. Cooke" }),
    ).toBeInTheDocument();
  });

  it("links each social profile with an accessible label", () => {
    renderHeader();
    const xLink = screen.getByRole("link", {
      name: "Charles C. W. Cooke on X",
    });
    expect(xLink).toHaveAttribute("href", "https://x.com/charlescwcooke");
  });

  it("expands the full bio below the short bio and collapses it again", async () => {
    const user = userEvent.setup();
    renderHeader(mockFullBio);

    expect(
      screen.queryByText(/Anglo-American history/u),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Expand" }));

    expect(screen.getByText(/Anglo-American history/u)).toBeInTheDocument();
    expect(
      screen.getByText(/senior writer for National Review/u),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Read Less" }));

    expect(
      screen.queryByText(/Anglo-American history/u),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(/senior writer for National Review/u),
    ).toBeInTheDocument();
  });

  it("hides the expand control when there is no full bio", () => {
    renderHeader();
    expect(
      screen.queryByRole("button", { name: "Expand" }),
    ).not.toBeInTheDocument();
  });

  it("renders sub-nav tabs pointing at their sections", () => {
    renderHeader();
    expect(screen.getByRole("link", { name: "Articles" })).toHaveAttribute(
      "href",
      "#stories",
    );
    expect(screen.getByRole("link", { name: "All" })).toBeInTheDocument();
  });
});
