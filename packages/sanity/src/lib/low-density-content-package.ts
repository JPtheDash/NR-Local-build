import { isRecord } from "@nr/shared/is-record";

export const lowDensityContentPackageVariants = [
  { title: "Video Card", value: "mediaCard" },
  { title: "Magazine Cards", value: "magazineCards" },
  { title: "Author Cards", value: "authorCards" },
  { title: "Image & Text Cards", value: "imageTextCards" },
] as const;

export const maxImageTextItems = 3;

export type LowDensityContentPackageVariant =
  (typeof lowDensityContentPackageVariants)[number]["value"];

type LowDensityContentPackageParent = Readonly<{
  packageVariant?: LowDensityContentPackageVariant;
  featuredItems?: readonly unknown[] | null;
  featuredArticles?: readonly unknown[] | null;
  featuredVideoArticles?: readonly unknown[] | null;
  featuredAuthors?: readonly unknown[] | null;
  imageTextItems?: readonly unknown[] | null;
}>;

const parseParent = (
  parent: unknown,
): LowDensityContentPackageParent | undefined =>
  isRecord(parent) ? parent : undefined;

function isPackageVariant(
  parent: unknown,
  variant: LowDensityContentPackageVariant,
): boolean {
  return parseParent(parent)?.packageVariant === variant;
}

export const isAuthorCardsVariant = (parent: unknown): boolean =>
  isPackageVariant(parent, "authorCards");

export const isMagazineCardsVariant = (parent: unknown): boolean =>
  isPackageVariant(parent, "magazineCards");

export const isMediaCardVariant = (parent: unknown): boolean =>
  isPackageVariant(parent, "mediaCard");

export const isImageTextCardsVariant = (parent: unknown): boolean =>
  isPackageVariant(parent, "imageTextCards");

export const skipLowDensityFilters = (parent: unknown): boolean =>
  isAuthorCardsVariant(parent) || isImageTextCardsVariant(parent);

export function validateImageTextItems(value: unknown): true | string {
  const count = Array.isArray(value) ? value.length : 0;
  if (count === 0) {
    return "Add at least 1 item";
  }
  if (count > maxImageTextItems) {
    return `Add at most ${maxImageTextItems} items`;
  }
  return true;
}

export function validateAuthorFeaturedItems(value: unknown): true | string {
  const count = Array.isArray(value) ? value.length : 0;
  if (count < 4) {
    return "Select at least 4 authors";
  }
  if (count > 8) {
    return "Select at most 8 authors";
  }
  return true;
}

export function featuredItemCount(parent: unknown): number {
  const value = parseParent(parent);
  if (!value) {
    return 0;
  }

  let variantCount: number | undefined;
  switch (value.packageVariant) {
    case "magazineCards":
      variantCount = value.featuredArticles?.length;
      break;
    case "mediaCard":
      variantCount = value.featuredVideoArticles?.length;
      break;
    case "authorCards":
      variantCount = value.featuredAuthors?.length;
      break;
    case "imageTextCards":
      variantCount = value.imageTextItems?.length;
      break;
    default:
      variantCount = undefined;
  }

  return variantCount ?? value.featuredItems?.length ?? 0;
}
