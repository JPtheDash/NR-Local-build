import type { ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { PlanCardData } from "@/components/PlanCard/PlanCard";
import type { PlanType } from "@/components/SubscriptionLandingPage/SubscriptionLandingPageContent";
import type { KeyedLowDensityContentPackage } from "@/components/SubscriptionLandingPage/SubscriptionLandingPage";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  getSubscriptionLandingPage: vi.fn(),
  getRequestFetchOptions: vi.fn(),
  getExactLiveSubscriptionMap: vi.fn(),
}));

vi.mock("@clerk/nextjs/server", () => ({ auth: mocks.auth }));

vi.mock("@/lib/checkout/plan-eligibility", () => ({
  getExactLiveSubscriptionMap: mocks.getExactLiveSubscriptionMap,
}));

vi.mock("@/sanity/get-subscription-landing-page", () => ({
  getSubscriptionLandingPage: mocks.getSubscriptionLandingPage,
}));

vi.mock("@/sanity/live", () => ({
  getRequestFetchOptions: mocks.getRequestFetchOptions,
}));

import { SubscriptionLandingPageServerInner } from "@/components/SubscriptionLandingPage/SubscriptionLandingPageServer";

type ResolvedPlans = Record<PlanType, PlanCardData[]>;

const resolveServerElement = async () =>
  (await SubscriptionLandingPageServerInner({
    params: Promise.resolve({ slug: ["default"] }),
    searchParams: Promise.resolve({}),
  })) as ReactElement<{
    plans: ResolvedPlans;
    lowDensityContentPackages: KeyedLowDensityContentPackage[];
  }>;

const offers = [
  { planCode: "nr-monthly", planType: "individual", displayName: "Monthly" },
  { planCode: "nr-annual", planType: "individual", displayName: "Annual" },
];

const magazineArticle = {
  _type: "article",
  _id: "article-1",
  title: "The Case for Term Limits",
  slug: "the-case-for-term-limits",
  articleType: "article",
  section: { slug: "politics-policy" },
  podcastSeries: null,
  byline: { authors: [] },
  topics: [],
  heroImage: {
    alt: "Capitol dome",
    image: {
      _type: "image",
      asset: { _type: "reference", _ref: "image-abc123-1200x800-jpg" },
    },
  },
};

const imageTextItem = {
  _key: "item-1",
  text: "Sharp, principled commentary",
  image: {
    _type: "image",
    asset: { _type: "reference", _ref: "image-abc123-1200x800-jpg" },
  },
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.getRequestFetchOptions.mockResolvedValue({
    perspective: "published",
    stega: false,
  });
  mocks.getSubscriptionLandingPage.mockResolvedValue({ offers });
});

describe("SubscriptionLandingPageServerInner", () => {
  it("flags a plan the authenticated user already holds and leaves others unflagged", async () => {
    mocks.auth.mockResolvedValue({ userId: "user_1" });
    mocks.getExactLiveSubscriptionMap.mockResolvedValue(
      new Map([
        ["nr-monthly", true],
        ["nr-annual", false],
      ]),
    );

    const element = await resolveServerElement();
    const { individual } = element.props.plans;

    expect(mocks.getExactLiveSubscriptionMap).toHaveBeenCalledWith("user_1", [
      "nr-monthly",
      "nr-annual",
    ]);
    expect(individual[0]).toMatchObject({
      id: "nr-monthly",
      alreadySubscribed: true,
    });
    expect(individual[1]).toMatchObject({
      id: "nr-annual",
      alreadySubscribed: false,
    });
  });

  it("marks all plans unsubscribed for an anonymous user without a Recurly lookup", async () => {
    mocks.auth.mockResolvedValue({ userId: null });

    const element = await resolveServerElement();
    const { individual } = element.props.plans;

    expect(mocks.getExactLiveSubscriptionMap).not.toHaveBeenCalled();
    expect(individual[0].alreadySubscribed).toBe(false);
    expect(individual[1].alreadySubscribed).toBe(false);
  });

  it("forwards the page's low density packages in authored order", async () => {
    mocks.auth.mockResolvedValue({ userId: null });
    mocks.getSubscriptionLandingPage.mockResolvedValue({
      offers,
      lowDensityContentPackages: [
        {
          _key: "package-1",
          packageVariant: "imageTextCards",
          sectionLabel: "What You Get",
          imageTextItems: [imageTextItem],
        },
        {
          _key: "package-2",
          packageVariant: "magazineCards",
          sectionLabel: "From the Magazine",
          featuredItems: [magazineArticle],
        },
      ],
    });

    const element = await resolveServerElement();

    expect(
      element.props.lowDensityContentPackages.map(
        (contentPackage) => contentPackage._key,
      ),
    ).toEqual(["package-1", "package-2"]);
  });

  it("forwards an empty list when the page has no packages", async () => {
    mocks.auth.mockResolvedValue({ userId: null });

    const element = await resolveServerElement();

    expect(element.props.lowDensityContentPackages).toEqual([]);
  });
});
