"use client";

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";

import { GlobalNavigationAccountActions } from "@/components/GlobalNavigation/GlobalNavigationAccountActions";
import { GlobalNavigationPromoActions } from "@/components/GlobalNavigation/GlobalNavigationPromoActions";
import { GlobalNavigationBrandLink } from "@/components/GlobalNavigation/GlobalNavigationBrandLink";
import { GlobalNavigationDesktopHeader } from "@/components/GlobalNavigation/GlobalNavigationDesktopHeader";
import { GlobalNavigationMenuToggle } from "@/components/GlobalNavigation/GlobalNavigationMenuToggle";
import type { GlobalNavigationDesktopShellProps } from "@/components/GlobalNavigation/GlobalNavigation.types";
import { globalNavigationDesktopShellVariants } from "@/components/GlobalNavigation/global-navigation-variants";
import { cn } from "@/lib/cn";

type GlobalNavigationDesktopShellRenderProps = Readonly<{
  expandedMenuPanel?: ReactNode;
  searchPath: string;
  searchSuggestions: string[];
}>;

type GlobalNavigationDesktopShellComponentProps =
  GlobalNavigationDesktopShellProps & GlobalNavigationDesktopShellRenderProps;

export function GlobalNavigationDesktopShell({
  showScrollBand,
  showAuthLinks,
  ctaLinks,
  utilityMenu,
  primaryMenu,
  isSubscriber,
  cartHref,
  currentPath,
  sectionsMenuOpen,
  hasExpandedMenu,
  openPrimaryDropdownLabel,
  onToggleSectionsMenu,
  onCloseSectionsMenu,
  onTogglePrimaryDropdown,
  onClosePrimaryDropdown,
  searchPath,
  searchSuggestions,
  expandedMenuPanel,
}: GlobalNavigationDesktopShellComponentProps) {
  const sectionsButtonRef = useRef<HTMLButtonElement>(null);
  const primaryNavRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const hasOpenDropdown = openPrimaryDropdownLabel != null;

    if (!sectionsMenuOpen && !hasOpenDropdown) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") {
        return;
      }

      event.stopPropagation();

      if (sectionsMenuOpen) {
        onCloseSectionsMenu();
        sectionsButtonRef.current?.focus();
        return;
      }

      if (hasOpenDropdown) {
        onClosePrimaryDropdown();
      }
    };

    const onPointerDown = (event: MouseEvent) => {
      if (!hasOpenDropdown) {
        return;
      }

      const { target } = event;
      if (!(target instanceof Node)) {
        return;
      }

      if (primaryNavRef.current?.contains(target)) {
        return;
      }

      onClosePrimaryDropdown();
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [
    onClosePrimaryDropdown,
    onCloseSectionsMenu,
    openPrimaryDropdownLabel,
    sectionsMenuOpen,
  ]);

  return (
    <div
      className={cn(
        "hidden w-full lg:block",
        showScrollBand &&
          "border-border-separator-default border-b border-solid",
      )}
    >
      <div className="grid-standard flex flex-col gap-y-4">
        <div
          className={globalNavigationDesktopShellVariants({
            layout: showScrollBand ? "scroll" : "default",
          })}
        >
          {showScrollBand ? (
            <div className="flex w-full items-center justify-between">
              <div className="flex min-w-0 flex-1 items-center">
                {hasExpandedMenu && (
                  <GlobalNavigationMenuToggle
                    buttonRef={sectionsButtonRef}
                    sectionsMenuOpen={sectionsMenuOpen}
                    onToggle={onToggleSectionsMenu}
                  />
                )}
              </div>
              <div className="flex min-w-0 shrink justify-center">
                <GlobalNavigationBrandLink size="md" />
              </div>
              <div className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-6">
                {showAuthLinks && (
                  <GlobalNavigationAccountActions cartHref={cartHref} />
                )}
                <GlobalNavigationPromoActions
                  ctaLinks={ctaLinks}
                  isSubscriber={isSubscriber}
                />
              </div>
            </div>
          ) : (
            <GlobalNavigationDesktopHeader
              cartHref={cartHref}
              ctaLinks={ctaLinks}
              currentPath={currentPath}
              hasExpandedMenu={hasExpandedMenu}
              isSubscriber={isSubscriber}
              openPrimaryDropdownLabel={openPrimaryDropdownLabel}
              primaryMenu={primaryMenu}
              primaryNavRef={primaryNavRef}
              searchPath={searchPath}
              searchSuggestions={searchSuggestions}
              sectionsButtonRef={sectionsButtonRef}
              sectionsMenuOpen={sectionsMenuOpen}
              showAuthLinks={showAuthLinks}
              utilityMenu={utilityMenu}
              onClosePrimaryDropdown={onClosePrimaryDropdown}
              onCloseSectionsMenu={onCloseSectionsMenu}
              onTogglePrimaryDropdown={onTogglePrimaryDropdown}
              onToggleSectionsMenu={onToggleSectionsMenu}
            />
          )}
        </div>
        {expandedMenuPanel}
      </div>
    </div>
  );
}
