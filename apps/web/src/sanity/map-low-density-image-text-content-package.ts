import { stegaClean } from "next-sanity";

import type { LowDensityImageTextItem } from "@/components/LowDensityImageTextContentPackage/low-density-image-text-content-package-types";
import type { ACTIVE_HOME_PAGE_QUERY_RESULT } from "@nr/sanity/types";

import type { sanityImageToProps } from "@/sanity/image";

type ContentPackage = NonNullable<
  NonNullable<ACTIVE_HOME_PAGE_QUERY_RESULT>["contentPackages"]
>[number];

// Structural, not the Home Page union member: every page sharing
// `lowDensityContentPackageProjection` maps through here.
export type LowDensityImageTextContentPackageData = Pick<
  Extract<ContentPackage, { _type: "lowDensityContentPackage" }>,
  "imageTextItems" | "packageVariant" | "sectionLabel"
>;

type ImageTextItem = NonNullable<
  LowDensityImageTextContentPackageData["imageTextItems"]
>[number];

type BuildImage = typeof sanityImageToProps;

// Rendered at 80px square; the box is 2x for high-density displays.
const imageBox = { width: 160, height: 160 } as const;
const imageSizes = "80px";

function mapImageTextItem(
  item: ImageTextItem,
  buildImage: BuildImage,
): LowDensityImageTextItem | null {
  const text = stegaClean(item.text ?? "").trim();
  if (!text) {
    return null;
  }

  const image = buildImage(
    { alt: "", image: item.image },
    imageBox,
    imageSizes,
  );
  if (!image) {
    return null;
  }

  return {
    id: item._key,
    image: { ...image, className: "rounded-sm" },
    text: item.text ?? text,
  };
}

export type MappedLowDensityImageTextContentPackage = Readonly<{
  items: LowDensityImageTextItem[];
  label: string;
}>;

export function mapLowDensityImageTextContentPackage(
  contentPackage: LowDensityImageTextContentPackageData,
  buildImage: BuildImage,
): MappedLowDensityImageTextContentPackage | null {
  if (
    stegaClean(contentPackage.packageVariant ?? "").trim() !== "imageTextCards"
  ) {
    return null;
  }

  if (!contentPackage.sectionLabel) {
    return null;
  }

  const items = (contentPackage.imageTextItems ?? []).flatMap(
    (item) => mapImageTextItem(item, buildImage) ?? [],
  );

  if (items.length === 0) {
    return null;
  }

  return { items, label: contentPackage.sectionLabel };
}
