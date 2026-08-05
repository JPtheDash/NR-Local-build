import type {
  ExpandedMenu,
  NavColumn,
  NavExpandedMenuSlot,
  NavigationCtaRole,
} from "@/components/GlobalNavigation/GlobalNavigation.types";

export function hasExpandedMenuContent(expandedMenu: ExpandedMenu): boolean {
  return expandedMenu.columns.length > 0;
}

export function flattenNavColumnSlots(
  column: NavColumn,
): NavExpandedMenuSlot[] {
  return column.slot2 == null ? [column.slot1] : [column.slot1, column.slot2];
}

export function flattenExpandedMenuSlots(
  expandedMenu: ExpandedMenu,
): NavExpandedMenuSlot[] {
  return expandedMenu.columns.flatMap((column) =>
    flattenNavColumnSlots(column),
  );
}

export function isCurrentNavigationPath(
  href: string,
  currentPath: string | undefined,
): boolean {
  if (currentPath == null || currentPath.length === 0) {
    return false;
  }

  if (href === currentPath) {
    return true;
  }

  if (href !== "/" && currentPath.startsWith(`${href}/`)) {
    return true;
  }

  return false;
}

export function usesNavigationPromotionalPrimaryButton(
  role: NavigationCtaRole,
  isSubscriber: boolean,
): boolean {
  if (role === "subscribe") {
    return true;
  }

  return isSubscriber && role === "donate";
}
