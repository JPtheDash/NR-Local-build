import { describe, expect, it } from "vitest";

import type { ImageProps } from "@/components/Image/Image";

import { mapNewsletterContentPackage } from "./map-newsletter-content-package";

type MapperInput = Parameters<typeof mapNewsletterContentPackage>[0];
type MapperBuildImage = Parameters<typeof mapNewsletterContentPackage>[1];
type NewsletterFixture = NonNullable<MapperInput["newsletters"]>[number];

const buildImage: MapperBuildImage = (image, box) =>
  image?.image
    ? {
        alt: image.alt ?? "",
        height: box.height,
        sizes: `${box.width}px`,
        src: "https://cdn.example/newsletter.jpg",
        width: box.width,
      }
    : undefined;

const buildImageNever = (): ImageProps | undefined => undefined;

const validNewsletter: NewsletterFixture = {
  title: "The Morning Jolt",
  badge: "Daily",
  newsletterId: "morning-jolt",
  description: "Jim Geraghty's daily politics newsletter.",
  image: {
    alt: "The Morning Jolt",
    image: {
      _type: "image" as const,
      asset: { _ref: "image-abc123-800x600-jpg", _type: "reference" as const },
      lqip: null,
      hotspot: null,
      crop: null,
    },
  },
};

const validContentPackage: MapperInput = {
  _key: "key-1",
  _type: "newsletterContentPackage",
  internalLabel: null,
  title: "Stay Informed",
  link: "/newsletters",
  newsletters: [validNewsletter],
};

describe("mapNewsletterContentPackage", () => {
  it("maps a valid content package", () => {
    expect(
      mapNewsletterContentPackage(validContentPackage, buildImage),
    ).toEqual({
      label: "Stay Informed",
      viewAllHref: "/newsletters",
      newsletters: [
        {
          id: "morning-jolt",
          title: "The Morning Jolt",
          frequency: "Daily",
          description: "Jim Geraghty's daily politics newsletter.",
          image: {
            alt: "The Morning Jolt",
            height: 136,
            sizes: "136px",
            src: "https://cdn.example/newsletter.jpg",
            width: 136,
          },
        },
      ],
    });
  });

  it("returns null when title is missing", () => {
    expect(
      mapNewsletterContentPackage(
        { ...validContentPackage, title: null },
        buildImage,
      ),
    ).toBeNull();
  });

  it("omits viewAllHref when link is empty", () => {
    const result = mapNewsletterContentPackage(
      { ...validContentPackage, link: null },
      buildImage,
    );
    expect(result?.viewAllHref).toBeUndefined();
  });

  it("drops newsletters missing an id, title, or badge", () => {
    const result = mapNewsletterContentPackage(
      {
        ...validContentPackage,
        newsletters: [
          validNewsletter,
          { ...validNewsletter, newsletterId: null },
          { ...validNewsletter, title: null },
          { ...validNewsletter, badge: null },
        ],
      },
      buildImage,
    );
    expect(result?.newsletters).toHaveLength(1);
  });

  it("returns null when every newsletter is dropped", () => {
    expect(
      mapNewsletterContentPackage(
        {
          ...validContentPackage,
          newsletters: [{ ...validNewsletter, newsletterId: null }],
        },
        buildImage,
      ),
    ).toBeNull();
  });

  it("returns null when newsletters is empty", () => {
    expect(
      mapNewsletterContentPackage(
        { ...validContentPackage, newsletters: [] },
        buildImage,
      ),
    ).toBeNull();
  });

  it("omits image when buildImage returns undefined", () => {
    const result = mapNewsletterContentPackage(
      validContentPackage,
      buildImageNever,
    );
    expect(result?.newsletters[0]?.image).toBeUndefined();
  });

  it("omits description when it is empty", () => {
    const result = mapNewsletterContentPackage(
      {
        ...validContentPackage,
        newsletters: [{ ...validNewsletter, description: null }],
      },
      buildImage,
    );
    expect(result?.newsletters[0]?.description).toBeUndefined();
  });
});
