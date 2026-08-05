"use client";

import type { RefObject } from "react";
import { useT } from "next-i18next/client";

import { MenuCloseIcon } from "@/components/icons/menu-close";
import { MenuSearchIcon } from "@/components/icons/menu-search";
import { primaryNavMenuToggleSlotClassName } from "@/components/GlobalNavigation/primary-nav-list-variants";
import { navigationIconControlClassName } from "@/components/GlobalNavigation/global-navigation-variants";
import { cn } from "@/lib/cn";

type GlobalNavigationMenuToggleProps = Readonly<{
  sectionsMenuOpen: boolean;
  buttonRef?: RefObject<HTMLButtonElement | null>;
  onToggle: () => void;
}>;

export function GlobalNavigationMenuToggle({
  sectionsMenuOpen,
  buttonRef,
  onToggle,
}: GlobalNavigationMenuToggleProps) {
  const { t } = useT("navigation");

  return (
    <button
      ref={buttonRef}
      aria-expanded={sectionsMenuOpen}
      aria-label={
        sectionsMenuOpen
          ? t("browseAllSections.closeAria")
          : t("browseAllSections.openAria")
      }
      className={cn(
        primaryNavMenuToggleSlotClassName,
        navigationIconControlClassName,
        "cursor-pointer",
      )}
      type="button"
      onClick={onToggle}
    >
      {sectionsMenuOpen ? <MenuCloseIcon /> : <MenuSearchIcon />}
    </button>
  );
}
