import { describe, expect, it } from "vitest";

import { FREESTAR_AD_PLACEMENT_USAGE } from "./freestar-ad-placement-usage";

describe("FREESTAR_AD_PLACEMENT_USAGE", () => {
  it("maps the article inline end placements", () => {
    expect(FREESTAR_AD_PLACEMENT_USAGE.articleInlineEndDesktop).toEqual({
      variant: "leaderboard",
    });
    expect(FREESTAR_AD_PLACEMENT_USAGE.articleInlineEndMobile).toEqual({
      variant: "leaderboard",
    });
  });

  it("maps the article breaker placements", () => {
    expect(FREESTAR_AD_PLACEMENT_USAGE.articleTopBreaker).toEqual({
      variant: "billboard",
    });
    expect(FREESTAR_AD_PLACEMENT_USAGE.articleBottomBreaker).toEqual({
      variant: "billboard",
    });
  });

  it("maps the side rail and sticky rail placements to the same rail placement", () => {
    expect(FREESTAR_AD_PLACEMENT_USAGE.articleSideRail).toEqual({
      variant: "portrait",
    });
    expect(FREESTAR_AD_PLACEMENT_USAGE.stickyRailPortrait).toEqual({
      variant: "portrait",
    });
    expect(FREESTAR_AD_PLACEMENT_USAGE.stickyRailMediumRectangle).toEqual({
      variant: "mediumRectangle",
    });
  });

  it("maps the sticky rail mobile commenting placement", () => {
    expect(FREESTAR_AD_PLACEMENT_USAGE.stickyRailMobileCommenting).toEqual({
      variant: "mediumRectangle",
    });
  });

  it("maps the hub top breaker placements", () => {
    expect(FREESTAR_AD_PLACEMENT_USAGE.hubTopBreakerDesktop).toEqual({
      variant: "billboard",
    });
    expect(FREESTAR_AD_PLACEMENT_USAGE.hubTopBreakerMobile).toEqual({
      variant: "mediumRectangle",
    });
  });

  it("maps the stories rail and category hero rail placements", () => {
    expect(FREESTAR_AD_PLACEMENT_USAGE.storiesRailDesktop).toEqual({
      variant: "portrait",
    });
    expect(FREESTAR_AD_PLACEMENT_USAGE.storiesRailMobile).toEqual({
      variant: "mediumRectangle",
    });
    expect(FREESTAR_AD_PLACEMENT_USAGE.categoryHeroRail).toEqual({
      variant: "mediumRectangle",
    });
  });
});
