import { describe, expect, it, vi } from "vitest";

const mockPaywallImageUrl = "https://cdn.example.com/paywall.png";

const mockUrlChain = {
  url: () => mockPaywallImageUrl,
};
const mockFitChain = {
  fit: () => mockUrlChain,
};
const mockHeightChain = {
  height: () => mockFitChain,
};
const mockWidthChain = {
  width: () => mockHeightChain,
};

vi.mock("@/sanity/image", () => ({
  urlFor: () => mockWidthChain,
}));

import { mapPaywallBannerVariant } from "./map-paywall-banner";

const variantFixture = {
  overline: "Exclusive Offer",
  title: "You have {{count}} free articles remaining",
  description: "Support fearless journalism.",
  visualAssets: [{ alt: "Promo", asset: { _ref: "image-1" } }],
};

const expectedImage = {
  src: mockPaywallImageUrl,
  width: 122,
  height: 135,
};

describe("mapPaywallBannerVariant", () => {
  it("builds the fixed zero-articles-left CTA from the subscription landing page URL", async () => {
    await expect(
      mapPaywallBannerVariant(variantFixture, {
        paywallVariant: "zeroArticlesLeft",
        freeRemaining: 0,
        subscriptionLandingPageUrl: "/subscribe/nr-plus",
        articlePath: null,
      }),
    ).resolves.toEqual({
      freeRemaining: 0,
      image: expectedImage,
      eyebrowLabel: "Exclusive Offer",
      title: "You have {{count}} free articles remaining",
      titleClassName: "heading-md-regular lg:heading-lg-regular",
      description: "Support fearless journalism.",
      primaryCta: {
        label: "Become a Member",
        href: "/subscribe/nr-plus?ref=paywall",
      },
    });
  });

  it("has no secondary CTA on the zero-articles-left variant", async () => {
    const mapped = await mapPaywallBannerVariant(variantFixture, {
      paywallVariant: "zeroArticlesLeft",
      freeRemaining: 0,
      subscriptionLandingPageUrl: "/subscribe/nr-plus",
      articlePath: "/culture/some-article",
    });

    expect(mapped?.secondaryCta).toBeUndefined();
    expect(mapped?.primaryCta).toEqual({
      label: "Become a Member",
      href: "/subscribe/nr-plus?ref=paywall&returnUrl=%2Fculture%2Fsome-article",
    });
  });

  it("builds a single fixed create-account CTA with no secondary CTA", async () => {
    const mapped = await mapPaywallBannerVariant(variantFixture, {
      paywallVariant: "createAccount",
      freeRemaining: 0,
      subscriptionLandingPageUrl: "/subscribe/nr-plus",
      articlePath: null,
    });

    expect(mapped?.primaryCta).toEqual({
      label: "See Subscription Offers",
      href: "/subscribe/nr-plus?ref=paywall",
    });
    expect(mapped?.secondaryCta).toBeUndefined();
  });

  it("includes a returnUrl on the create-account CTA when an article path is provided", async () => {
    const mapped = await mapPaywallBannerVariant(variantFixture, {
      paywallVariant: "createAccount",
      freeRemaining: 0,
      subscriptionLandingPageUrl: "/subscribe/nr-plus",
      articlePath: "/culture/some-article",
    });

    expect(mapped?.primaryCta).toEqual({
      label: "See Subscription Offers",
      href: "/subscribe/nr-plus?ref=paywall&returnUrl=%2Fculture%2Fsome-article",
    });
  });

  it("uses the CMS title as the sign-in form heading and fixes the promo heading, with no description or image", async () => {
    const mapped = await mapPaywallBannerVariant(variantFixture, {
      paywallVariant: "createAccount",
      freeRemaining: 0,
      subscriptionLandingPageUrl: "/subscribe/nr-plus",
      articlePath: null,
    });

    expect(mapped?.title).toBe("Unlock unlimited access");
    expect(mapped?.signInFormHeading).toBe(
      "You have {{count}} free articles remaining",
    );
    expect(mapped?.description).toBeUndefined();
    expect(mapped?.image).toBeUndefined();
  });

  it("maps the create-account variant even when the CMS has no visual asset", async () => {
    const mapped = await mapPaywallBannerVariant(
      {
        title: "Create your free account",
      },
      {
        paywallVariant: "createAccount",
        freeRemaining: 0,
        subscriptionLandingPageUrl: "/subscribe/nr-plus",
        articlePath: null,
      },
    );

    expect(mapped?.signInFormHeading).toBe("Create your free account");
    expect(mapped?.image).toBeUndefined();
  });

  it("falls back to /subscribe when there is no subscription landing page URL", async () => {
    const mapped = await mapPaywallBannerVariant(variantFixture, {
      paywallVariant: "zeroArticlesLeft",
      freeRemaining: 0,
      subscriptionLandingPageUrl: null,
      articlePath: null,
    });

    expect(mapped?.primaryCta.href).toBe("/subscribe?ref=paywall");
  });

  it("returns null when the variant is not configured", async () => {
    await expect(
      mapPaywallBannerVariant(null, {
        paywallVariant: "zeroArticlesLeft",
        freeRemaining: 0,
        articlePath: null,
      }),
    ).resolves.toBeNull();
  });

  it("returns null when title is missing", async () => {
    await expect(
      mapPaywallBannerVariant(
        { description: "Support fearless journalism." },
        {
          paywallVariant: "zeroArticlesLeft",
          freeRemaining: 0,
          articlePath: null,
        },
      ),
    ).resolves.toBeNull();
  });

  it("maps the zero-articles-left variant from title alone, with no image", async () => {
    const mapped = await mapPaywallBannerVariant(
      { title: "Only title" },
      {
        paywallVariant: "zeroArticlesLeft",
        freeRemaining: 0,
        subscriptionLandingPageUrl: "/subscribe/nr-plus",
        articlePath: null,
      },
    );

    expect(mapped?.title).toBe("Only title");
    expect(mapped?.image).toBeUndefined();
  });
});
