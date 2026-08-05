import { describe, expect, it, vi } from "vitest";

vi.mock("./env", () => ({
  projectId: "test-project",
  dataset: "production",
  apiVersion: "2026-02-01",
}));

import { isSanityCdnUrl } from "@/sanity/is-sanity-cdn-url";

import { sanityImageSourceToProps, sanityImageToProps, urlFor } from "./image";

describe("urlFor", () => {
  it("builds a Sanity CDN URL from an image asset reference", () => {
    const url = urlFor({
      _type: "image",
      asset: {
        _ref: "image-abc123-800x600-jpg",
        _type: "reference",
      },
    })
      .width(1200)
      .url();

    expect(isSanityCdnUrl(url)).toBe(true);
    expect(url).toContain("/images/test-project/production/");
    expect(url).toContain("w=1200");
  });

  it("applies chained transformations before returning the URL", () => {
    const url = urlFor({
      _type: "image",
      asset: {
        _ref: "image-abc123-800x600-jpg",
        _type: "reference",
      },
    })
      .width(800)
      .height(600)
      .fit("crop")
      .url();

    expect(url).toContain("w=800");
    expect(url).toContain("h=600");
    expect(url).toContain("fit=crop");
  });
});

describe("sanityImageSourceToProps", () => {
  it("includes sizes derived from the image box width", () => {
    const props = sanityImageSourceToProps(
      {
        _type: "image",
        asset: {
          _ref: "image-abc123-200x200-jpg",
          _type: "reference",
        },
      },
      { width: 80, height: 80 },
      "Author name",
    );

    expect(props).toMatchObject({
      alt: "Author name",
      height: 80,
      sizes: "80px",
      width: 80,
    });
    expect(props?.src).toContain("w=80");
  });

  it("uses a caller-supplied responsive sizes over the box width", () => {
    const props = sanityImageSourceToProps(
      {
        _type: "image",
        asset: {
          _ref: "image-abc123-200x200-jpg",
          _type: "reference",
        },
      },
      { width: 80, height: 80 },
      "Author name",
      "(min-width: 64rem) 672px, 100vw",
    );

    expect(props?.sizes).toBe("(min-width: 64rem) 672px, 100vw");
  });
});

describe("sanityImageToProps", () => {
  it("uses a caller-supplied responsive sizes over the box width", () => {
    const props = sanityImageToProps(
      {
        alt: "Hero image",
        image: {
          _type: "image",
          asset: {
            _ref: "image-abc123-1200x630-jpg",
            _type: "reference",
          },
        },
      },
      { width: 640, height: 360 },
      "(max-width: 1024px) 100vw, 320px",
    );

    expect(props?.sizes).toBe("(max-width: 1024px) 100vw, 320px");
    expect(props?.src).toContain("w=640");
  });
});
