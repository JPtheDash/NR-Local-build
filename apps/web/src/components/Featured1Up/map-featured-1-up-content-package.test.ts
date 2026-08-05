import { describe, expect, it, vi } from "vitest";

import { mapFeatured1UpContentPackageToProps } from "@/components/Featured1Up/map-featured-1-up-content-package";

const mockUrl = () => "https://cdn.sanity.io/images/test/image.jpg";
const mockFit = () => ({ url: mockUrl });
const mockHeight = () => ({ fit: mockFit });
const mockWidth = () => ({ height: mockHeight });

vi.mock("@/sanity/image", () => ({ urlFor: () => ({ width: mockWidth }) }));

const mockAsset = {
  _ref: "image-abc123-800x600-jpg",
  _type: "reference" as const,
};

const mockImage = {
  _type: "image" as const,
  asset: mockAsset,
  hotspot: null,
  crop: null,
  dimensions: {
    _type: "sanity.imageDimensions" as const,
    width: 800,
    height: 600,
  },
  lqip: "data:image/jpeg;base64,abc",
};

const mockHeroImage = {
  alt: "A featured article image",
  image: mockImage,
};

const mockHeadshot = {
  _type: "image" as const,
  asset: { _ref: "image-headshot-400x400-jpg", _type: "reference" as const },
  hotspot: undefined,
  crop: undefined,
};

const mockAuthor = {
  _id: "author-1",
  displayNameByline: "Jane Smith",
  slug: "jane-smith",
  firstName: "Jane",
  middleName: null,
  lastName: "Smith",
  headshot: mockHeadshot,
};

const mockArticle = {
  _id: "article-1",
  title: "The Featured Article Title",
  slug: "the-featured-article-title",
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
        { _type: "span" as const, _key: "dek-0-0", text: "A brief summary." },
      ],
    },
  ],
  mobileSummaryDek: null,
  heroImage: mockHeroImage,
  byline: { authors: [mockAuthor] },
  topics: [{ title: "Politics", slug: "politics" }],
};

const mockPackage = {
  _type: "featured1UpContentPackage" as const,
  _key: "pkg-1",
  internalLabel: "Featured 1-Up",
  featuredItem: mockArticle,
  overrideHeroImage: null,
  relatedStoriesItems: null,
};

describe("mapFeatured1UpContentPackageToProps", () => {
  it("returns null when featuredItem is missing", () => {
    expect(
      mapFeatured1UpContentPackageToProps({
        ...mockPackage,
        featuredItem: null,
      }),
    ).toBeNull();
  });

  it("returns null when featured title is empty", () => {
    expect(
      mapFeatured1UpContentPackageToProps({
        ...mockPackage,
        featuredItem: { ...mockArticle, title: "" },
      }),
    ).toBeNull();
  });

  it("returns null when featured slug is empty", () => {
    expect(
      mapFeatured1UpContentPackageToProps({
        ...mockPackage,
        featuredItem: { ...mockArticle, slug: "" },
      }),
    ).toBeNull();
  });

  it("returns null when featured image is missing", () => {
    expect(
      mapFeatured1UpContentPackageToProps({
        ...mockPackage,
        featuredItem: { ...mockArticle, heroImage: null },
      }),
    ).toBeNull();
  });

  it("returns null when featured image asset is missing", () => {
    expect(
      mapFeatured1UpContentPackageToProps({
        ...mockPackage,
        featuredItem: {
          ...mockArticle,
          heroImage: {
            alt: "alt",
            image: {
              _type: "image" as const,
              asset: undefined,
              hotspot: null,
              crop: null,
              dimensions: null,
              lqip: null,
            },
          },
        },
      }),
    ).toBeNull();
  });

  it("maps a complete package to props", () => {
    const result = mapFeatured1UpContentPackageToProps(mockPackage);

    expect(result).not.toBeNull();
    expect(result?.featured.title).toBe("The Featured Article Title");
    expect(result?.featured.link).toEqual({
      href: "/politics/the-featured-article-title",
    });
    expect(result?.featured.eyebrow).toBe("Politics");
    expect(result?.featured.image.src).toBe(
      "https://cdn.sanity.io/images/test/image.jpg",
    );
    expect(result?.featured.image.alt).toBe("A featured article image");
    expect(result?.featured.image.blurDataURL).toBe(
      "data:image/jpeg;base64,abc",
    );
    expect(result?.featured.image.placeholder).toBe("blur");
  });

  it("maps authors with correct href", () => {
    const result = mapFeatured1UpContentPackageToProps(mockPackage);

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

  it("drops authors with missing id, name, or slug", () => {
    const result = mapFeatured1UpContentPackageToProps({
      ...mockPackage,
      featuredItem: {
        ...mockArticle,
        byline: {
          authors: [
            {
              _id: "",
              displayNameByline: "Jane Smith",
              slug: "jane-smith",
              firstName: null,
              middleName: null,
              lastName: null,
              headshot: null,
            },
            {
              _id: "author-1",
              displayNameByline: "",
              slug: "jane-smith",
              firstName: null,
              middleName: null,
              lastName: null,
              headshot: null,
            },
            {
              _id: "author-1",
              displayNameByline: "Jane Smith",
              slug: "",
              firstName: null,
              middleName: null,
              lastName: null,
              headshot: null,
            },
            mockAuthor,
          ],
        },
      },
    });

    expect(result?.featured.authors).toHaveLength(1);
    expect(result?.featured.authors?.[0]._id).toBe("author-1");
  });

  it("uses overrideHeroImage when provided", () => {
    const override = {
      alt: "Override image alt",
      image: { ...mockImage, lqip: null },
    };
    const result = mapFeatured1UpContentPackageToProps({
      ...mockPackage,
      overrideHeroImage: override,
    });

    expect(result?.featured.image.alt).toBe("Override image alt");
    expect(result?.featured.image.placeholder).toBeUndefined();
  });

  it("sets eyebrow to undefined when topics is empty", () => {
    const result = mapFeatured1UpContentPackageToProps({
      ...mockPackage,
      featuredItem: { ...mockArticle, topics: [] },
    });

    expect(result?.featured.eyebrow).toBeUndefined();
  });

  it("maps related stories", () => {
    const result = mapFeatured1UpContentPackageToProps({
      ...mockPackage,
      relatedStoriesItems: [
        {
          ...mockArticle,
          _id: "related-1",
          title: "Related Story",
          slug: "related-story",
        },
      ],
    });

    expect(result?.relatedStories).toHaveLength(1);
    expect(result?.relatedStories?.[0].title).toBe("Related Story");
    expect(result?.relatedStories?.[0].link).toEqual({
      href: "/politics/related-story",
    });
  });

  it("filters out related stories with missing title or slug", () => {
    const result = mapFeatured1UpContentPackageToProps({
      ...mockPackage,
      relatedStoriesItems: [
        { ...mockArticle, title: "", slug: "valid-slug" },
        { ...mockArticle, title: "Valid Title", slug: "" },
        { ...mockArticle, title: "Keep This", slug: "keep-this" },
      ],
    });

    expect(result?.relatedStories).toHaveLength(1);
    expect(result?.relatedStories?.[0].title).toBe("Keep This");
  });

  it("sets relatedStories to undefined when all stories are filtered out", () => {
    const result = mapFeatured1UpContentPackageToProps({
      ...mockPackage,
      relatedStoriesItems: [{ ...mockArticle, title: "", slug: "" }],
    });

    expect(result?.relatedStories).toBeUndefined();
  });

  it("sets relatedStories to undefined when relatedStoriesItems is null", () => {
    const result = mapFeatured1UpContentPackageToProps(mockPackage);

    expect(result?.relatedStories).toBeUndefined();
  });

  it("omits blurDataURL and placeholder when lqip is absent", () => {
    const result = mapFeatured1UpContentPackageToProps({
      ...mockPackage,
      featuredItem: {
        ...mockArticle,
        heroImage: {
          alt: "No lqip image",
          image: { ...mockImage, lqip: null },
        },
      },
    });

    expect(result?.featured.image.blurDataURL).toBeUndefined();
    expect(result?.featured.image.placeholder).toBeUndefined();
  });

  it("maps avatar from the first author's firstName, lastName, and headshot", () => {
    const result = mapFeatured1UpContentPackageToProps(mockPackage);

    expect(result?.featured.avatar).toEqual({
      firstName: "Jane",
      lastName: "Smith",
      image: mockHeadshot,
    });
  });

  it("sets avatar to undefined when the first author has no firstName or lastName", () => {
    const result = mapFeatured1UpContentPackageToProps({
      ...mockPackage,
      featuredItem: {
        ...mockArticle,
        byline: {
          authors: [
            {
              ...mockAuthor,
              firstName: null,
              middleName: null,
              lastName: null,
            },
          ],
        },
      },
    });

    expect(result?.featured.avatar).toBeUndefined();
  });

  it("sets avatar to undefined when byline has no authors", () => {
    const result = mapFeatured1UpContentPackageToProps({
      ...mockPackage,
      featuredItem: {
        ...mockArticle,
        byline: { authors: [] },
      },
    });

    expect(result?.featured.avatar).toBeUndefined();
  });
});
