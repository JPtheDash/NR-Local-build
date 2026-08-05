import { describe, expect, it } from "vitest";

import { FollowsProvider } from "@/components/FollowsProvider/FollowsProvider";
import { SeriesListingHeaderDisplay } from "@/components/ListingHeader/SeriesListingHeaderDisplay";
import type { SeriesListingHeaderDisplayProps } from "@/components/ListingHeader/SeriesListingHeaderDisplay";
import { SignInDialogProvider } from "@/components/SignInDialogProvider/SignInDialogProvider";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";
import { fulfilledFollowState } from "@/lib/test/follow-state";
import { render, screen } from "@/lib/test/test-utils";

import { mockDescription, mockSeriesLogo } from "./ListingHeader.mocks";

function renderHeader(
  overrides: Partial<SeriesListingHeaderDisplayProps> = {},
) {
  render(
    <SignInDialogProvider>
      <FollowsProvider statePromise={fulfilledFollowState(EMPTY_FOLLOW_STATE)}>
        <SeriesListingHeaderDisplay
          description={mockDescription}
          newsletterId="corner"
          newsletterLabel="Subscribe to Capital Matters Newsletter"
          targetId="section-capital-matters"
          targetType="section"
          title="Capital Matters"
          {...overrides}
        />
      </FollowsProvider>
    </SignInDialogProvider>,
  );
}

describe("SeriesListingHeaderDisplay", () => {
  it("renders the title as the page heading with a follow control and description", () => {
    renderHeader();

    expect(
      screen.getByRole("heading", { level: 1, name: "Capital Matters" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("switch")).toHaveAccessibleName(/Capital Matters/);
    expect(screen.getByText(mockDescription)).toBeInTheDocument();
  });

  it("offers the newsletter sign-up under its own label", () => {
    renderHeader();

    expect(
      screen.getByLabelText("Subscribe to Capital Matters Newsletter"),
    ).toBeInTheDocument();
  });

  it("offers no sign-up when the series has no newsletter", () => {
    renderHeader({ newsletterId: undefined, newsletterLabel: undefined });

    expect(screen.queryByTestId("newsletter-form")).not.toBeInTheDocument();
  });

  it("serves an L1 topic with the same layout, only the follow target differs", () => {
    renderHeader({ targetType: "topic", targetId: "topic-capital-matters" });

    expect(
      screen.getByRole("heading", { level: 1, name: "Capital Matters" }),
    ).toBeInTheDocument();
    expect(screen.getByTestId("newsletter-form")).toBeInTheDocument();
    expect(screen.getByRole("switch")).toHaveAccessibleName(/Capital Matters/);
  });

  it("shows the wordmark instead of the title text, keeping the heading named", () => {
    renderHeader({ logo: mockSeriesLogo });

    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading).toHaveAccessibleName("Capital Matters");
    expect(
      screen.getByRole("img", { name: "Capital Matters" }),
    ).toBeInTheDocument();
  });

  it("omits the description when there is none", () => {
    renderHeader({ description: undefined });

    expect(screen.queryByText(mockDescription)).not.toBeInTheDocument();
  });
});
