import type { AdVariant } from "@/components/AdPlaceholder/AdPlaceholder";

type AdPlacementUsage = Readonly<{
  variant: AdVariant;
}>;

const adPlacementUsage = (variant: AdVariant): AdPlacementUsage => ({
  variant,
});

// Maps each ad slot's rendering location in the app to the size variant it
// requests. Keep this as the single place that ties a usage site to a
// variant — components should import from here rather than inlining
// placement strings or variants.
export const FREESTAR_AD_PLACEMENT_USAGE = {
  articleInlineEndDesktop: adPlacementUsage("leaderboard"),
  articleInlineEndMobile: adPlacementUsage("leaderboard"),
  articleTopBreaker: adPlacementUsage("billboard"),
  articleBottomBreaker: adPlacementUsage("billboard"),
  articleSideRail: adPlacementUsage("portrait"),
  // Same placement as `articleSideRail` — the sticky ad content package
  // renders further down the page than the side rail ad in
  // FastArticleLayout, but both usages share the same generic size-based
  // placement.
  stickyRailPortrait: adPlacementUsage("portrait"),
  stickyRailMediumRectangle: adPlacementUsage("mediumRectangle"),
  stickyRailMobileCommenting: adPlacementUsage("mediumRectangle"),
  // Shared by the author bio, section hub, and topic hub pages' top breaker.
  hubTopBreakerDesktop: adPlacementUsage("billboard"),
  hubTopBreakerMobile: adPlacementUsage("mediumRectangle"),
  // Shared by the stories and tag-stories packages' rail ad.
  storiesRailDesktop: adPlacementUsage("portrait"),
  storiesRailMobile: adPlacementUsage("mediumRectangle"),
  // The expandable hub's card package: in-package on desktop, breaker below on mobile.
  expandableHubCardPackageDesktop: adPlacementUsage("mediumRectangle"),
  expandableHubCardPackageMobile: adPlacementUsage("mediumRectangle"),
  // The author hub's sticky rail ad (desktop) and in-list ad (mobile).
  authorHubRailDesktop: adPlacementUsage("portrait"),
  authorHubRailMobile: adPlacementUsage("mediumRectangle"),
  categoryHeroRail: adPlacementUsage("mediumRectangle"),
} as const;
