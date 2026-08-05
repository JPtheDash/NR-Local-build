"use client";

import { Activity } from "react";
import type { RefObject } from "react";
import { useT } from "next-i18next/client";

import { MenuCloseIcon } from "@/components/icons/menu-close";
import { MenuSearchIcon } from "@/components/icons/menu-search";
import type {
  CtaLink,
  ExpandedMenu,
} from "@/components/GlobalNavigation/GlobalNavigation.types";
import { GlobalNavigationAccountActions } from "@/components/GlobalNavigation/GlobalNavigationAccountActions";
import { navigationIconControlClassName } from "@/components/GlobalNavigation/global-navigation-variants";
import { GlobalNavigationBrandLink } from "@/components/GlobalNavigation/GlobalNavigationBrandLink";
import { GlobalNavigationMobilePanel } from "@/components/GlobalNavigation/GlobalNavigationMobilePanel";
import { cn } from "@/lib/cn";

type GlobalNavigationMobileShellProps = Readonly<{
  mobileMenuToggleId: string;
  mobilePanelId: string;
  mobileMenuOpen: boolean;
  mobileToggleRef: RefObject<HTMLButtonElement | null>;
  expandedMenu: ExpandedMenu;
  ctaLinks?: CtaLink[];
  isSubscriber: boolean;
  cartHref: string;
  searchPath: string;
  searchSuggestions: string[];
  onToggleMobileMenu: () => void;
}>;

export function GlobalNavigationMobileShell({
  mobileMenuToggleId,
  mobilePanelId,
  mobileMenuOpen,
  mobileToggleRef,
  expandedMenu,
  ctaLinks,
  isSubscriber,
  cartHref,
  searchPath,
  searchSuggestions,
  onToggleMobileMenu,
}: GlobalNavigationMobileShellProps) {
  const { t } = useT("navigation");

  return (
    <div className="block w-full lg:hidden">
      <div
        className={cn(
          "border-border-separator-default flex w-full items-center justify-between border-b border-solid",
          "bg-bg-header-primary px-5 py-4",
        )}
      >
        <button
          ref={mobileToggleRef}
          id={mobileMenuToggleId}
          aria-controls={mobilePanelId}
          aria-expanded={mobileMenuOpen}
          aria-label={
            mobileMenuOpen ? t("mobileMenu.close") : t("mobileMenu.open")
          }
          className={cn(navigationIconControlClassName, "cursor-pointer")}
          type="button"
          onClick={onToggleMobileMenu}
        >
          {mobileMenuOpen ? <MenuCloseIcon /> : <MenuSearchIcon />}
        </button>
        <div className="flex min-w-0 flex-1 justify-center px-2">
          <GlobalNavigationBrandLink size="sm" />
        </div>
        <GlobalNavigationAccountActions cartHref={cartHref} />
      </div>
      <Activity mode={mobileMenuOpen ? "visible" : "hidden"}>
        <div
          aria-label={t("mobileMenu.panel")}
          className="w-full"
          id={mobilePanelId}
          role="region"
        >
          <GlobalNavigationMobilePanel
            ctaLinks={ctaLinks}
            expandedMenu={expandedMenu}
            isSubscriber={isSubscriber}
            searchPath={searchPath}
            searchSuggestions={searchSuggestions}
          />
        </div>
      </Activity>
    </div>
  );
}
