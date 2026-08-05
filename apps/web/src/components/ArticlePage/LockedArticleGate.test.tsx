import type { ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockResolveLockedArticleAccess = vi.hoisted(() => vi.fn());

// ArticlePageContent pulls in the real Sanity live client (GlobalNavigation →
// defineLive), which can only run inside an actual RSC server context — mock
// it out so this test only exercises LockedArticleGate's own decision logic.
vi.mock("./ArticlePageContent", () => ({
  ArticlePageContent: (props: Record<string, unknown>) => props,
}));

vi.mock("./resolve-locked-article-access", () => ({
  resolveLockedArticleAccess: mockResolveLockedArticleAccess,
}));

import { articleFixture } from "./article-template.mocks";
import { LockedArticleGate } from "./LockedArticleGate";

const propsOf = (element: ReactElement): Record<string, unknown> =>
  element.props as Record<string, unknown>;

const gatedArticleFixture = {
  ...articleFixture,
  accessLevel: {
    title: "NR Plus",
    entitlementCode: "nrplus",
    subscriptionLandingPageUrl: null,
    paywallBanner: null,
  },
};

beforeEach(() => {
  mockResolveLockedArticleAccess.mockReset();
});

describe("LockedArticleGate", () => {
  it("stays locked with create-account banner for anonymous denied access", async () => {
    mockResolveLockedArticleAccess.mockResolvedValue({
      locked: true,
      bannerVariant: "createAccount",
      freeRemaining: 0,
    });

    const element = await LockedArticleGate({
      article: articleFixture,
      fetchOptions: { perspective: "published", stega: false },
      globalSettings: null,
      searchParams: Promise.resolve({}),
    });

    expect(mockResolveLockedArticleAccess).toHaveBeenCalledWith({
      articleId: articleFixture._id,
      requiredEntitlementCode: undefined,
      bypassKey: undefined,
    });
    expect(propsOf(element)).toMatchObject({
      locked: true,
      paywallBannerVariant: "createAccount",
      freeRemaining: 0,
    });
  });

  it("stays locked with zero-articles banner when meter is exhausted", async () => {
    mockResolveLockedArticleAccess.mockResolvedValue({
      locked: true,
      bannerVariant: "zeroArticlesLeft",
      freeRemaining: 0,
    });

    const element = await LockedArticleGate({
      article: gatedArticleFixture,
      fetchOptions: { perspective: "published", stega: false },
      globalSettings: null,
      searchParams: Promise.resolve({ bypass_key: "bad-key" }),
    });

    expect(mockResolveLockedArticleAccess).toHaveBeenCalledWith({
      articleId: articleFixture._id,
      requiredEntitlementCode: "nrplus",
      bypassKey: "bad-key",
    });
    expect(propsOf(element)).toMatchObject({
      locked: true,
      paywallBannerVariant: "zeroArticlesLeft",
      freeRemaining: 0,
    });
  });

  it("unlocks when bypass or meter grants access", async () => {
    mockResolveLockedArticleAccess.mockResolvedValue({
      locked: false,
      reason: "bypass",
    });

    const element = await LockedArticleGate({
      article: articleFixture,
      fetchOptions: { perspective: "published", stega: false },
      globalSettings: null,
      searchParams: Promise.resolve({ bypass_key: "good-key" }),
    });

    expect(propsOf(element)).toMatchObject({ locked: false });
  });
});
