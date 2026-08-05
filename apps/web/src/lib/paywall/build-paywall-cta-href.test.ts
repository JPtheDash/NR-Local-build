import { describe, expect, it } from "vitest";

import { buildPaywallCtaHref } from "./build-paywall-cta-href";

describe("buildPaywallCtaHref", () => {
  it("adds the paywall ref with no returnUrl when there is no article path", () => {
    expect(buildPaywallCtaHref("/subscribe", null)).toBe(
      "/subscribe?ref=paywall",
    );
  });

  it("adds returnUrl when an article path is given", () => {
    expect(buildPaywallCtaHref("/subscribe", "/culture/some-article")).toBe(
      "/subscribe?ref=paywall&returnUrl=%2Fculture%2Fsome-article",
    );
  });

  it("preserves an existing query string on the href", () => {
    expect(buildPaywallCtaHref("/subscribe/dca?utm_source=email", null)).toBe(
      "/subscribe/dca?utm_source=email&ref=paywall",
    );
  });
});
