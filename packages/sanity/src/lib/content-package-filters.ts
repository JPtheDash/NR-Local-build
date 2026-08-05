import { isRecord } from "@nr/shared/is-record";

export type ContentPackageFiltersValue = Readonly<{
  sections?: readonly unknown[] | null;
  taxonomyTags?: readonly unknown[] | null;
  topics?: readonly unknown[] | null;
}>;

export const contentPackageFilterFields = [
  "sections",
  "taxonomyTags",
  "topics",
] as const satisfies readonly (keyof ContentPackageFiltersValue)[];

export const featuredItemsDescription = "Leave empty for dynamic population";

export const filtersRequiredWhenFeaturedEmptyMessage =
  "Select at least one filter when Featured Items is empty";

const parseFilters = (
  filters: unknown,
): ContentPackageFiltersValue | undefined =>
  isRecord(filters) ? filters : undefined;

export function arrayFieldLength(parent: unknown, fieldName: string): number {
  if (!isRecord(parent)) {
    return 0;
  }

  const value = parent[fieldName];
  return Array.isArray(value) ? value.length : 0;
}

export function hasSelectedFilters(filters: unknown): boolean {
  const value = parseFilters(filters);
  if (!value) {
    return false;
  }

  return contentPackageFilterFields.some((field) => !!value[field]?.length);
}

type ValidateContentPackageFiltersOptions = Readonly<{
  getFeaturedItemCount: (parent: unknown) => number;
  skipWhen?: (parent: unknown) => boolean;
}>;

export function validateContentPackageFilters(
  filters: unknown,
  parent: unknown,
  options: ValidateContentPackageFiltersOptions,
): true | string {
  if (options.skipWhen?.(parent)) {
    return true;
  }

  if (options.getFeaturedItemCount(parent) > 0) {
    return true;
  }

  if (hasSelectedFilters(filters)) {
    return true;
  }

  return filtersRequiredWhenFeaturedEmptyMessage;
}
