import type { ACTIVE_HOME_PAGE_QUERY_RESULT } from "@nr/sanity/types";

import type { AdContentPackageProps } from "@/components/AdContentPackage/AdContentPackage";

type ContentPackage = NonNullable<
  NonNullable<ACTIVE_HOME_PAGE_QUERY_RESULT>["contentPackages"]
>[number];

type AdContentPackageData = Extract<
  ContentPackage,
  { _type: "adContentPackage" }
>;

export function mapAdContentPackage(
  contentPackage: AdContentPackageData,
): AdContentPackageProps | null {
  const { variant } = contentPackage;
  if (!variant) {
    return null;
  }

  return {
    variant,
  };
}
