import { describe, expect, it } from "vitest";

import type { Entitlement } from "@/lib/entitlements";
import {
  buildUserSubscriptionContext,
  selectPromoBanner,
} from "@/lib/account/resolve-promo-banner";
import type { PromoBannerCandidate } from "@/lib/account/resolve-promo-banner";

const NOW = 1_700_000_000;

const activeEntitlement = (): Entitlement => ({
  status: "granted",
  exp: NOW + 3600,
});

const banner = (
  overrides: Partial<PromoBannerCandidate> = {},
): PromoBannerCandidate => ({
  headline: "Upgrade",
  subtitle: "Subtitle",
  ctaLabel: "Subscribe",
  ctaLink: "/subscribe",
  backgroundColor: null,
  audience: "nonSubscribers",
  accessLevel: null,
  ...overrides,
});

describe("selectPromoBanner", () => {
  it("returns the first matching banner when multiple audiences match", () => {
    const selected = selectPromoBanner(
      [
        banner({ audience: "subscribers", headline: "For subscribers" }),
        banner({ audience: "all", headline: "For everyone" }),
      ],
      buildUserSubscriptionContext({ nrplus: activeEntitlement() }, NOW),
    );

    expect(selected?.headline).toBe("For subscribers");
  });

  it("returns a non-subscriber banner for signed-out users", () => {
    const selected = selectPromoBanner(
      [banner({ audience: "nonSubscribers", headline: "Join us" })],
      buildUserSubscriptionContext({}, NOW),
    );

    expect(selected?.headline).toBe("Join us");
  });

  it("skips non-subscriber banners for active subscribers", () => {
    const selected = selectPromoBanner(
      [banner({ audience: "nonSubscribers", headline: "Join us" })],
      buildUserSubscriptionContext({ nrplus: activeEntitlement() }, NOW),
    );

    expect(selected).toBeNull();
  });

  it("returns an everyone banner regardless of subscription status", () => {
    const selected = selectPromoBanner(
      [banner({ audience: "all", headline: "For everyone" })],
      buildUserSubscriptionContext({}, NOW),
    );

    expect(selected?.headline).toBe("For everyone");
  });

  it("matches subscriber banners against the configured access level entitlement code", () => {
    const selected = selectPromoBanner(
      [
        banner({
          audience: "subscribers",
          headline: "Archive upgrade",
          accessLevel: {
            _id: "access-level-1",
            title: "Archive",
            entitlementCode: "archive",
          },
        }),
      ],
      buildUserSubscriptionContext({ archive: activeEntitlement() }, NOW),
    );

    expect(selected?.headline).toBe("Archive upgrade");
  });

  it("skips subscriber banners when the access level entitlement code does not match", () => {
    const selected = selectPromoBanner(
      [
        banner({
          audience: "subscribers",
          headline: "Archive upgrade",
          accessLevel: {
            _id: "access-level-1",
            title: "Archive",
            entitlementCode: "archive",
          },
        }),
      ],
      buildUserSubscriptionContext({ nrplus: activeEntitlement() }, NOW),
    );

    expect(selected).toBeNull();
  });

  it("matches subscriber banners with no access level when the user has any entitlement", () => {
    const selected = selectPromoBanner(
      [banner({ audience: "subscribers", headline: "Any subscriber" })],
      buildUserSubscriptionContext({ archive: activeEntitlement() }, NOW),
    );

    expect(selected?.headline).toBe("Any subscriber");
  });

  it("skips subscriber banners with no access level when the user has no entitlements", () => {
    const selected = selectPromoBanner(
      [banner({ audience: "subscribers", headline: "Any subscriber" })],
      buildUserSubscriptionContext({}, NOW),
    );

    expect(selected).toBeNull();
  });
});

describe("buildUserSubscriptionContext", () => {
  it("treats users with any active entitlement as subscribers", () => {
    const context = buildUserSubscriptionContext(
      { nrplus: activeEntitlement() },
      NOW,
    );

    expect(context.isSubscriber).toBe(true);
  });

  it("treats users with no entitlements as non-subscribers", () => {
    const context = buildUserSubscriptionContext({}, NOW);

    expect(context.isSubscriber).toBe(false);
  });
});
