import { describe, expect, it, vi } from "vitest";

const mockUrlBuilder = {
  width: vi.fn().mockReturnThis(),
  height: vi.fn().mockReturnThis(),
  fit: vi.fn().mockReturnThis(),
  url: vi
    .fn()
    .mockReturnValue(
      "https://cdn.sanity.io/images/test/production/image-ref.jpg",
    ),
};

vi.mock("@/sanity/image", () => ({
  urlFor: () => mockUrlBuilder,
}));

import { mapStandardCardPackageToProps } from "@/components/StandardCardPackage/map-standard-card-package";

const validImage = {
  asset: { _ref: "image-ref", _type: "reference" as const },
  _type: "image" as const,
  hotspot: null,
  crop: null,
  dimensions: {
    _type: "sanity.imageDimensions" as const,
    width: 1600,
    height: 900,
    aspectRatio: 16 / 9,
  },
  lqip: null,
};

const validHeroImage = {
  alt: "An article image",
  image: validImage,
};

const validAuthor = {
  _id: "author-1",
  displayNameByline: "Jane Smith",
  slug: "jane-smith",
  firstName: "Jane",
  middleName: null,
  lastName: "Smith",
  headshot: null,
};

const validFeaturedItem = {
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
  mobileSummaryDek: null,
  heroImage: validHeroImage,
  byline: { authors: [validAuthor] },
  topics: [],
};

const validSecondaryItem = {
  _id: "article-2",
  title: "Secondary Title",
  slug: "secondary-title",
  articleType: "article" as const,
  section: { slug: "politics" },
  podcastSeries: null,
  summaryDek: null,
  mobileSummaryDek: null,
  heroImage: validHeroImage,
  byline: { authors: [validAuthor] },
  topics: [],
};

const validPackage = {
  _key: "pkg-1",
  _type: "standardCardPackage" as const,
  internalLabel: "Test Package",
  sectionHeader: "Top Stories",
  featuredItem: validFeaturedItem,
  secondaryItems: [validSecondaryItem],
};

describe("mapStandardCardPackageToProps", () => {
  it("returns null when featuredItem is null", () => {
    expect(
      mapStandardCardPackageToProps({ ...validPackage, featuredItem: null }),
    ).toBeNull();
  });

  it("returns null when featuredItem has no title", () => {
    expect(
      mapStandardCardPackageToProps({
        ...validPackage,
        featuredItem: { ...validFeaturedItem, title: null },
      }),
    ).toBeNull();
  });

  it("returns null when featuredItem has no slug", () => {
    expect(
      mapStandardCardPackageToProps({
        ...validPackage,
        featuredItem: { ...validFeaturedItem, slug: null },
      }),
    ).toBeNull();
  });

  it("maps a valid package to StandardCardPackageProps", () => {
    const result = mapStandardCardPackageToProps(validPackage);

    expect(result).not.toBeNull();
    expect(result?.featured.title).toBe("Article Title");
    expect(result?.featured.href).toBe("/politics/article-title");
    expect(result?.featured.dek).toEqual(validFeaturedItem.summaryDek);
    expect(result?.featured.authors).toEqual([
      {
        _id: "author-1",
        name: "Jane Smith",
        href: "/authors/jane-smith",
        firstName: "Jane",
        lastName: "Smith",
      },
    ]);
  });

  it("maps the section header label", () => {
    const result = mapStandardCardPackageToProps(validPackage);

    expect(result?.sectionHeader).toEqual({ label: "Top Stories" });
  });

  it("omits sectionHeader when null", () => {
    const result = mapStandardCardPackageToProps({
      ...validPackage,
      sectionHeader: null,
    });

    expect(result?.sectionHeader).toBeUndefined();
  });

  it("maps a featured image using the CDN URL constrained to computed dimensions", () => {
    const result = mapStandardCardPackageToProps(validPackage);

    expect(result?.featured.image?.src).toBe(
      "https://cdn.sanity.io/images/test/production/image-ref.jpg",
    );
    expect(result?.featured.image?.alt).toBe("An article image");
    expect(mockUrlBuilder.width).toHaveBeenCalledWith(
      result?.featured.image?.width,
    );
    expect(mockUrlBuilder.height).toHaveBeenCalledWith(
      result?.featured.image?.height,
    );
    expect(mockUrlBuilder.fit).toHaveBeenCalledWith("max");
  });

  it("sets blurDataURL and placeholder when lqip is present", () => {
    const result = mapStandardCardPackageToProps({
      ...validPackage,
      featuredItem: {
        ...validFeaturedItem,
        heroImage: {
          ...validHeroImage,
          image: { ...validImage, lqip: "data:image/jpeg;base64,abc123" },
        },
      },
    });

    expect(result?.featured.image?.blurDataURL).toBe(
      "data:image/jpeg;base64,abc123",
    );
    expect(result?.featured.image?.placeholder).toBe("blur");
  });

  it("omits blurDataURL and placeholder when lqip is null", () => {
    const result = mapStandardCardPackageToProps(validPackage);

    expect(result?.featured.image?.blurDataURL).toBeUndefined();
    expect(result?.featured.image?.placeholder).toBeUndefined();
  });

  it("sets featured image to undefined when heroImage has no asset", () => {
    const result = mapStandardCardPackageToProps({
      ...validPackage,
      featuredItem: {
        ...validFeaturedItem,
        heroImage: {
          ...validHeroImage,
          image: { ...validImage, asset: undefined },
        },
      },
    });

    expect(result?.featured.image).toBeUndefined();
  });

  it("maps secondary articles", () => {
    const result = mapStandardCardPackageToProps(validPackage);

    expect(result?.secondaryArticles).toHaveLength(1);
    expect(result?.secondaryArticles[0]?.title).toBe("Secondary Title");
    expect(result?.secondaryArticles[0]?.link?.href).toBe(
      "/politics/secondary-title",
    );
  });

  it("filters out secondary articles with no title", () => {
    const result = mapStandardCardPackageToProps({
      ...validPackage,
      secondaryItems: [{ ...validSecondaryItem, title: null }],
    });

    expect(result?.secondaryArticles).toHaveLength(0);
  });

  it("filters out secondary articles with no slug", () => {
    const result = mapStandardCardPackageToProps({
      ...validPackage,
      secondaryItems: [{ ...validSecondaryItem, slug: null }],
    });

    expect(result?.secondaryArticles).toHaveLength(0);
  });

  it("filters out authors missing a name or slug", () => {
    const result = mapStandardCardPackageToProps({
      ...validPackage,
      featuredItem: {
        ...validFeaturedItem,
        byline: {
          authors: [
            {
              _id: "a1",
              displayNameByline: null,
              slug: "slug",
              firstName: null,
              middleName: null,
              lastName: null,
              headshot: null,
            },
            {
              _id: "a2",
              displayNameByline: "Name",
              slug: null,
              firstName: null,
              middleName: null,
              lastName: null,
              headshot: null,
            },
            {
              _id: "a3",
              displayNameByline: "Valid Name",
              slug: "valid-slug",
              firstName: "Valid",
              middleName: null,
              lastName: "Name",
              headshot: null,
            },
          ],
        },
      },
    });

    expect(result?.featured.authors).toEqual([
      {
        _id: "a3",
        name: "Valid Name",
        href: "/authors/valid-slug",
        firstName: "Valid",
        lastName: "Name",
      },
    ]);
  });
});
