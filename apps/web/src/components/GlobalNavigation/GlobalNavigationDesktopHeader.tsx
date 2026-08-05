import type { RefObject } from "react";

import { useT } from "next-i18next/client";

import { MenuCloseIcon } from "@/components/icons/menu-close";
import { GlobalNavigationAccountActions } from "@/components/GlobalNavigation/GlobalNavigationAccountActions";
import { GlobalNavigationPromoActions } from "@/components/GlobalNavigation/GlobalNavigationPromoActions";
import { GlobalNavigationBrandLink } from "@/components/GlobalNavigation/GlobalNavigationBrandLink";
import { GlobalNavigationSearch } from "@/components/GlobalNavigation/GlobalNavigationSearch";
import { GlobalNavigationMenuToggle } from "@/components/GlobalNavigation/GlobalNavigationMenuToggle";
import type { GlobalNavigationDesktopShellProps } from "@/components/GlobalNavigation/GlobalNavigation.types";
import { isCurrentNavigationPath } from "@/components/GlobalNavigation/global-navigation-utils";
import { navigationIconControlClassName } from "@/components/GlobalNavigation/global-navigation-variants";
import {
  primaryNavHorizontalRowClassName,
  primaryNavMenuToggleSlotClassName,
} from "@/components/GlobalNavigation/primary-nav-list-variants";
import {
  NavMenuItem,
  NavigationMenuNavList,
  NavigationMenuItem,
} from "@/components/ui/navigation-menu/navigation-menu";
import { PrimaryNavList } from "@/components/GlobalNavigation/PrimaryNavList";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";

export type GlobalNavigationDesktopHeaderProps = Readonly<
  Pick<
    GlobalNavigationDesktopShellProps,
    | "utilityMenu"
    | "primaryMenu"
    | "ctaLinks"
    | "isSubscriber"
    | "cartHref"
    | "currentPath"
    | "showAuthLinks"
    | "sectionsMenuOpen"
    | "hasExpandedMenu"
    | "openPrimaryDropdownLabel"
    | "onToggleSectionsMenu"
    | "onTogglePrimaryDropdown"
    | "onClosePrimaryDropdown"
  > & {
    primaryNavRef: RefObject<HTMLElement | null>;
    sectionsButtonRef: RefObject<HTMLButtonElement | null>;
    searchPath: string;
    searchSuggestions: string[];
    onCloseSectionsMenu: () => void;
  }
>;

type NavigationDoubleSeparatorProps = Readonly<{
  className?: string;
}>;

function NavigationDoubleSeparator({
  className,
}: NavigationDoubleSeparatorProps) {
  return (
    <div aria-hidden="true" className={cn("flex flex-col gap-1", className)}>
      <Separator decorative orientation="horizontal" />
      <Separator decorative orientation="horizontal" />
    </div>
  );
}

type ExpandedMenuHeaderRowProps = Readonly<{
  closeButtonRef?: RefObject<HTMLButtonElement | null>;
  searchPath: string;
  searchSuggestions: string[];
  onClose: () => void;
}>;

function ExpandedMenuHeaderRow({
  closeButtonRef,
  searchPath,
  searchSuggestions,
  onClose,
}: ExpandedMenuHeaderRowProps) {
  const { t } = useT("navigation");

  return (
    <div className={primaryNavHorizontalRowClassName}>
      <button
        ref={closeButtonRef}
        aria-expanded
        aria-label={t("browseAllSections.closeAria")}
        className={cn(
          primaryNavMenuToggleSlotClassName,
          navigationIconControlClassName,
          "cursor-pointer",
        )}
        type="button"
        onClick={onClose}
      >
        <MenuCloseIcon />
      </button>
      <div className="flex min-w-0 flex-1 justify-center">
        <GlobalNavigationSearch
          className="w-full max-w-159.5"
          searchPath={searchPath}
          searchSuggestions={searchSuggestions}
        />
      </div>
    </div>
  );
}

export function GlobalNavigationDesktopHeader({
  utilityMenu,
  primaryMenu,
  ctaLinks,
  isSubscriber,
  cartHref,
  currentPath,
  showAuthLinks,
  sectionsMenuOpen,
  hasExpandedMenu,
  openPrimaryDropdownLabel,
  onToggleSectionsMenu,
  onTogglePrimaryDropdown,
  onClosePrimaryDropdown,
  primaryNavRef,
  sectionsButtonRef,
  searchPath,
  searchSuggestions,
  onCloseSectionsMenu,
}: GlobalNavigationDesktopHeaderProps) {
  const { t } = useT("navigation");

  const showExpandedMenuHeader = sectionsMenuOpen && hasExpandedMenu;
  const showPrimaryNavRow = primaryMenu.length > 0 || hasExpandedMenu;
  const sectionsMenuToggle = (
    <GlobalNavigationMenuToggle
      buttonRef={sectionsButtonRef}
      sectionsMenuOpen={sectionsMenuOpen}
      onToggle={onToggleSectionsMenu}
    />
  );

  return (
    <>
      <div className="col-span-full grid min-h-10 w-full grid-cols-[1fr_auto_1fr] items-center gap-4">
        <div className="flex items-center gap-3">
          <nav>
            {utilityMenu.length > 0 && (
              <NavigationMenuNavList
                ariaLabel={t("utilityNav.aria")}
                listClassName="flex flex-wrap items-center gap-3"
              >
                {utilityMenu.map((link, index) => (
                  <NavigationMenuItem
                    className="flex items-center gap-3"
                    key={`${link.href}-${link.label}`}
                  >
                    {index > 0 && (
                      <Separator
                        decorative
                        className="h-4 self-center"
                        color="light"
                        orientation="vertical"
                      />
                    )}
                    <NavMenuItem
                      ariaCurrentPage={isCurrentNavigationPath(
                        link.href,
                        currentPath,
                      )}
                      href={link.href}
                      label={link.label}
                      openInNewTab={link.openInNewTab}
                      size="sm-md-weight"
                      variant="link"
                    />
                  </NavigationMenuItem>
                ))}
              </NavigationMenuNavList>
            )}
          </nav>
        </div>
        <div className="flex min-w-0 shrink justify-center">
          <GlobalNavigationBrandLink size="lg" />
        </div>
        <div className="flex min-w-0 flex-wrap items-center justify-end gap-5">
          {showAuthLinks && (
            <GlobalNavigationAccountActions cartHref={cartHref} />
          )}
          <GlobalNavigationPromoActions
            ctaLinks={ctaLinks}
            isSubscriber={isSubscriber}
          />
        </div>
      </div>

      <div className="col-span-full mt-6 flex flex-col">
        {showExpandedMenuHeader ? (
          <div className="flex flex-col gap-4">
            <NavigationDoubleSeparator />
            <ExpandedMenuHeaderRow
              closeButtonRef={sectionsButtonRef}
              searchPath={searchPath}
              searchSuggestions={searchSuggestions}
              onClose={onCloseSectionsMenu}
            />
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            <Separator decorative orientation="horizontal" />
            {showPrimaryNavRow &&
              (primaryMenu.length > 0 ? (
                <nav aria-label="Primary navigation" ref={primaryNavRef}>
                  <PrimaryNavList
                    currentPath={currentPath}
                    items={primaryMenu}
                    leadingSlot={
                      hasExpandedMenu ? sectionsMenuToggle : undefined
                    }
                    openPrimaryDropdownLabel={openPrimaryDropdownLabel}
                    onClosePrimaryDropdown={onClosePrimaryDropdown}
                    onTogglePrimaryDropdown={onTogglePrimaryDropdown}
                  />
                </nav>
              ) : (
                <div className={primaryNavHorizontalRowClassName}>
                  {sectionsMenuToggle}
                </div>
              ))}
            <NavigationDoubleSeparator />
          </div>
        )}
      </div>
    </>
  );
}
