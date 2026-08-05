import { arrayFieldLength } from "./content-package-filters";

// TODO - to be replaced with isRecord from @nr/shared/is-record once that lands
const isRecord = (value: unknown): value is Record<string, unknown> =>
  value != null && typeof value === "object";

export const highDensityContentPackageSlotTypes = [
  { title: "Video Card", value: "videoCard" },
  { title: "Standard Card List (4)", value: "standardCardList" },
  { title: "Small Card List (4)", value: "smallCardList" },
] as const;

export type HighDensityContentPackageSlotType =
  (typeof highDensityContentPackageSlotTypes)[number]["value"];

type HighDensityContentPackageSlotParent = Readonly<{
  slotType?: HighDensityContentPackageSlotType;
}>;

const parseParent = (
  parent: unknown,
): HighDensityContentPackageSlotParent | undefined =>
  isRecord(parent) ? parent : undefined;

export function isSlotType(
  parent: unknown,
  slotType: HighDensityContentPackageSlotType,
): boolean {
  return parseParent(parent)?.slotType === slotType;
}

export const isCardListSlotType = (parent: unknown): boolean =>
  isSlotType(parent, "standardCardList") || isSlotType(parent, "smallCardList");

export function cardListItemCount(parent: unknown): number {
  if (isSlotType(parent, "standardCardList")) {
    return arrayFieldLength(parent, "standardCardList");
  }

  if (isSlotType(parent, "smallCardList")) {
    return arrayFieldLength(parent, "smallCardList");
  }

  return 0;
}

export function validateCardListLength(
  value: unknown,
  label: string,
): true | string {
  const count = Array.isArray(value) ? value.length : 0;

  if (count > 4) {
    return `${label} allows a maximum of 4 items`;
  }

  return true;
}
