import { describe, expect, it, vi } from "vitest";

const urlForMock = vi.hoisted(() => ({
  fit: vi.fn().mockReturnThis(),
  height: vi.fn().mockReturnThis(),
  ignoreImageParams: vi.fn().mockReturnThis(),
  url: vi
    .fn()
    .mockReturnValue("https://cdn.sanity.io/images/test/mock-image.jpg"),
  width: vi.fn().mockReturnThis(),
}));

vi.mock("@/sanity/image", () => ({
  urlFor: vi.fn().mockReturnValue(urlForMock),
}));

import type { ACTIVE_HOME_PAGE_QUERY_RESULT } from "@nr/sanity/types";

import { mapFeaturedHeroContentPackageToProps } from "@/components/FeaturedHeroContentPackage/map-featured-hero-content-package";

const mockImage = {
  _type: "image" as const,
  asset: { _ref: "image-abc123-800x600-jpg", _type: "reference" as const },
  hotspot: null,
  crop: null,
  dimensions: {
    _type: "sanity.imageDimensions" as const,
    width: 800,
    height: 600,
    aspectRatio: 800 / 600,
  },
  lqip: "data:image/jpeg;base64,abc",
};

const mockAuthor = {
  _id: "author-1",
  displayNameByline: "Jane Smith",
  slug: "jane-smith",
  firstName: "Jane",
  middleName: null,
  lastName: "Smith",
  headshot: null,
};

const mockArticle = {
  _id: "article-1",
  title: "Article Title",
  slug: "article-title",
  articleType: "article" as const,
  section: { slug: "politics" },
  podcastSeries: null,
  summaryDek: [
    {
      _type: "block" as const,
      _key: "dek-0",
      style: "normal" as const,
      markDefs: [],
      children: [
        { _type: "span" as const, _key: "dek-0-0", text: "A short summary." },
      ],
    },
  ],
  mobileSummaryDek: [
    {
      _type: "block" as const,
      _key: "mdek-0",
      style: "normal" as const,
      markDefs: [],
      children: [
        { _type: "span" as const, _key: "mdek-0-0", text: "A mobile summary." },
      ],
    },
  ],
  heroImage: { alt: "Hero alt text", image: mockImage },
  byline: { authors: [mockAuthor] },
  topics: [{ title: "Politics" }],
};

const mockSecondaryArticle = (index: number) => ({
  _id: `article-secondary-${index}`,
  title: `Secondary Article ${index}`,
  slug: `secondary-article-${index}`,
  articleType: "article" as const,
  section: { slug: "politics" },
  podcastSeries: null,
  summaryDek: null,
  mobileSummaryDek: null,
  heroImage: {
    alt: `Secondary alt ${index}`,
    image: mockImage,
  },
  byline: { authors: [mockAuthor] },
  topics: null,
});

type HomePage = NonNullable<ACTIVE_HOME_PAGE_QUERY_RESULT>;

const mockData: HomePage = {
  _id: "home-page-1",
  internalLabel: "Home Page",
  featuredHeroContentPackage: {
    title: "Recommended",
    myFeedUrl: { label: "My Feed", href: "/feed" },
    featuredItem: {
      ...mockArticle,
      relatedContent: {
        relatedArticles: [
          {
            _id: "related-1",
            title: "Related Article",
            slug: "related-article",
            articleType: "article" as const,
            section: { slug: "politics" },
            podcastSeries: null,
            summaryDek: null,
            mobileSummaryDek: null,
            heroImage: mockArticle.heroImage,
            byline: mockArticle.byline,
            topics: mockArticle.topics,
          },
        ],
        relatedArchivalArticles: [],
      },
    },
    heroImageOverride: null,
    secondaryArticles: [mockSecondaryArticle(1), mockSecondaryArticle(2)],
    recommendedArticles: [mockSecondaryArticle(3)],
    subscriptionCta: {
      text: "Subscribe for unlimited access.",
      ctaButtonText: "Subscribe for $2 a week",
      ctaLink: "/subscribe",
      image: mockImage,
    },
  },
  contentPackages: [],
};

const withPkg = (
  overrides: Partial<NonNullable<HomePage["featuredHeroContentPackage"]>>,
): ACTIVE_HOME_PAGE_QUERY_RESULT => ({
  ...mockData,
  featuredHeroContentPackage: {
    ...(mockData.featuredHeroContentPackage as NonNullable<
      HomePage["featuredHeroContentPackage"]
    >),
    ...overrides,
  },
});

describe("mapFeaturedHeroContentPackageToProps", () => {
  it("returns null when data is null", () => {
    expect(mapFeaturedHeroContentPackageToProps(null)).toBeNull();
  });

  it("returns null when featuredHeroContentPackage is absent", () => {
    expect(
      mapFeaturedHeroContentPackageToProps({
        ...mockData,
        featuredHeroContentPackage: null,
      }),
    ).toBeNull();
  });

  it("returns null when featuredItem is missing", () => {
    expect(
      mapFeaturedHeroContentPackageToProps(withPkg({ featuredItem: null })),
    ).toBeNull();
  });

  it("returns null when featuredItem has no title", () => {
    expect(
      mapFeaturedHeroContentPackageToProps(
        withPkg({
          featuredItem: { ...mockArticle, title: null, relatedContent: null },
        }),
      ),
    ).toBeNull();
  });

  it("returns null when featuredItem has no slug", () => {
    expect(
      mapFeaturedHeroContentPackageToProps(
        withPkg({
          featuredItem: { ...mockArticle, slug: null, relatedContent: null },
        }),
      ),
    ).toBeNull();
  });

  it("returns null when hero image cannot be resolved", () => {
    expect(
      mapFeaturedHeroContentPackageToProps(
        withPkg({
          heroImageOverride: null,
          featuredItem: {
            ...mockArticle,
            heroImage: null,
            relatedContent: null,
          },
        }),
      ),
    ).toBeNull();
  });

  it("still returns props when myFeedUrl is missing (feed is optional)", () => {
    const result = mapFeaturedHeroContentPackageToProps(
      withPkg({ myFeedUrl: null }),
    );
    expect(result).not.toBeNull();
    expect(result?.feed).toBeUndefined();
  });

  it("maps hero title and href from featuredItem", () => {
    const result = mapFeaturedHeroContentPackageToProps(mockData);
    expect(result?.hero.title).toBe("Article Title");
    expect(result?.hero.href).toBe("/politics/article-title");
  });

  it("maps hero dek and mobileDek from featuredItem", () => {
    const result = mapFeaturedHeroContentPackageToProps(mockData);
    expect(result?.hero.dek).toEqual(mockArticle.summaryDek);
    expect(result?.hero.mobileDek).toEqual(mockArticle.mobileSummaryDek);
  });

  it("leaves mobileDek undefined when mobileSummaryDek is absent", () => {
    const result = mapFeaturedHeroContentPackageToProps(
      withPkg({
        featuredItem: {
          ...mockArticle,
          mobileSummaryDek: null,
          relatedContent: null,
        },
      }),
    );
    expect(result?.hero.dek).toEqual(mockArticle.summaryDek);
    expect(result?.hero.mobileDek).toBeUndefined();
  });

  it("maps feed label and href from myFeedUrl", () => {
    const result = mapFeaturedHeroContentPackageToProps(mockData);
    expect(result?.feed).toEqual({ label: "My Feed", href: "/feed" });
  });

  it("maps subscription CTA when all fields are present", () => {
    const result = mapFeaturedHeroContentPackageToProps(mockData);
    expect(result?.subscriptionCta?.text).toBe(
      "Subscribe for unlimited access.",
    );
    expect(result?.subscriptionCta?.image).toMatchObject({
      src: "https://cdn.sanity.io/images/test/mock-image.jpg",
      width: 344,
      height: 258,
    });
    expect(urlForMock.ignoreImageParams).toHaveBeenCalled();
    expect(result?.subscriptionCta?.cta).toEqual({
      label: "Subscribe for $2 a week",
      href: "/subscribe",
    });
  });

  it("omits subscription CTA when required fields are missing", () => {
    const result = mapFeaturedHeroContentPackageToProps(
      withPkg({
        subscriptionCta: {
          text: "Subscribe for unlimited access.",
          ctaButtonText: null,
          ctaLink: "/subscribe",
          image: mockImage,
        },
      }),
    );
    expect(result?.subscriptionCta).toBeUndefined();
  });

  it("still returns props when subscriptionCta is absent", () => {
    const result = mapFeaturedHeroContentPackageToProps(
      withPkg({ subscriptionCta: null }),
    );
    expect(result).not.toBeNull();
    expect(result?.subscriptionCta).toBeUndefined();
  });

  it("maps exactly two standard cards", () => {
    const result = mapFeaturedHeroContentPackageToProps(mockData);
    expect(result?.standardCards).toHaveLength(2);
    expect(result?.standardCards[0].title).toBe("Secondary Article 1");
    expect(result?.standardCards[1].title).toBe("Secondary Article 2");
  });

  it("maps recommended cards", () => {
    const result = mapFeaturedHeroContentPackageToProps(mockData);
    expect(result?.recommendedCards).toHaveLength(1);
    expect(result?.recommendedCards[0].title).toBe("Secondary Article 3");
  });

  it("maps recommendedLabel from package title", () => {
    const result = mapFeaturedHeroContentPackageToProps(mockData);
    expect(result?.recommendedLabel).toBe("Recommended");
  });

  it("maps author name and href correctly", () => {
    const result = mapFeaturedHeroContentPackageToProps(mockData);
    const [author] = result?.hero.authors ?? [];
    expect(author).toEqual({
      _id: "author-1",
      name: "Jane Smith",
      href: "/authors/jane-smith",
      firstName: "Jane",
      lastName: "Smith",
    });
  });

  it("filters out authors with missing required fields", () => {
    const result = mapFeaturedHeroContentPackageToProps(
      withPkg({
        featuredItem: {
          ...mockArticle,
          byline: {
            authors: [
              {
                _id: "",
                displayNameByline: "Jane",
                slug: "jane",
                firstName: null,
                middleName: null,
                lastName: null,
                headshot: null,
              },
              {
                _id: "id-2",
                displayNameByline: null,
                slug: "jane2",
                firstName: null,
                middleName: null,
                lastName: null,
                headshot: null,
              },
              {
                _id: "id-3",
                displayNameByline: "Valid",
                slug: "valid",
                firstName: null,
                middleName: null,
                lastName: null,
                headshot: null,
              },
            ],
          },
          relatedContent: null,
        },
      }),
    );
    expect(result?.hero.authors).toHaveLength(1);
    expect(result?.hero.authors?.[0].name).toBe("Valid");
  });

  it("uses heroImageOverride alt when override is present", () => {
    const result = mapFeaturedHeroContentPackageToProps(
      withPkg({
        heroImageOverride: {
          alt: "Override alt",
          image: mockImage,
        },
      }),
    );
    expect(result?.hero.image?.alt).toBe("Override alt");
  });

  it("includes lqip as blurDataURL when present", () => {
    const result = mapFeaturedHeroContentPackageToProps(mockData);
    expect(result?.hero.image?.blurDataURL).toBe("data:image/jpeg;base64,abc");
    expect(result?.hero.image?.placeholder).toBe("blur");
  });

  it("omits blurDataURL when lqip is null", () => {
    const noLqipImage = { ...mockImage, lqip: null };
    const result = mapFeaturedHeroContentPackageToProps(
      withPkg({
        heroImageOverride: {
          alt: "Alt",
          image: noLqipImage,
        },
      }),
    );
    expect(result?.hero.image?.blurDataURL).toBeUndefined();
    expect(result?.hero.image?.placeholder).toBeUndefined();
  });
});
