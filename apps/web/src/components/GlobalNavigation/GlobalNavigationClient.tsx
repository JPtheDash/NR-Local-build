"use client";

import { useEffect, useId, useReducer, useRef } from "react";
import { usePathname } from "next/navigation";

import type { GlobalNavigationProps } from "@/components/GlobalNavigation/GlobalNavigation.types";
import { GlobalNavigationDesktopShell } from "@/components/GlobalNavigation/GlobalNavigationDesktopShell";
import { GlobalNavigationExpandedMenu } from "@/components/GlobalNavigation/GlobalNavigationExpandedMenu";
import { GlobalNavigationHeader } from "@/components/GlobalNavigation/GlobalNavigationHeader";
import { GlobalNavigationMobileShell } from "@/components/GlobalNavigation/GlobalNavigationMobileShell";
import {
  createInitialNavigationState,
  navigationReducer,
} from "@/components/GlobalNavigation/navigation-reducer";
import { hasExpandedMenuContent } from "@/components/GlobalNavigation/global-navigation-utils";
import { useScrolledPastThreshold } from "@/hooks/use-scrolled-past-threshold";

const defaultSearchPath = "/search";
const defaultCartHref = "/cart";
const emptySearchSuggestions: string[] = [];
const navigationScrollElevatedThresholdPx = 8;

function desktopShowsScrollBand(
  layout: GlobalNavigationProps["layout"],
  isScrolled: boolean,
) {
  const resolvedLayout = layout ?? "default";
  return (
    resolvedLayout === "scroll" || (resolvedLayout === "default" && isScrolled)
  );
}

export function GlobalNavigationClient({
  layout = "default",
  primaryMenu,
  utilityMenu,
  ctaLinks,
  expandedMenu,
  isSubscriber = false,
  cartHref = defaultCartHref,
  searchPath = defaultSearchPath,
  searchSuggestions = emptySearchSuggestions,
  currentPath,
  variant = "default",
  initialMobileMenuOpen = false,
  initialSectionsMenuOpen = false,
  showAuthLinks = true,
}: GlobalNavigationProps) {
  const pathname = usePathname();
  const activePath = currentPath ?? pathname;
  const mobileReactId = useId();
  const mobileMenuToggleId = `${mobileReactId}-mobile-menu-toggle`;
  const mobilePanelId = `${mobileReactId}-mobile-panel`;
  const [navigationState, dispatch] = useReducer(
    navigationReducer,
    createInitialNavigationState(
      initialMobileMenuOpen,
      initialSectionsMenuOpen,
    ),
  );
  const isScrolled = useScrolledPastThreshold(
    navigationScrollElevatedThresholdPx,
  );
  const showScrollBand = desktopShowsScrollBand(layout, isScrolled);
  const hasExpandedMenu = hasExpandedMenuContent(expandedMenu);
  const mobileToggleRef = useRef<HTMLButtonElement>(null);
  const isInitialPathnameRenderRef = useRef(true);
  const headerVariant = showScrollBand ? "default" : variant;

  useEffect(() => {
    if (isInitialPathnameRenderRef.current) {
      isInitialPathnameRenderRef.current = false;
      return;
    }

    dispatch({ type: "close_all_overlays" });
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        dispatch({ type: "close_mobile_menu" });
        mobileToggleRef.current?.focus();
      }
    };

    if (navigationState.mobileMenuOpen) {
      document.addEventListener("keydown", onKeyDown);
    }

    return () => {
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [navigationState.mobileMenuOpen]);

  return (
    <GlobalNavigationHeader scrolled={showScrollBand} variant={headerVariant}>
      <GlobalNavigationMobileShell
        cartHref={cartHref}
        ctaLinks={ctaLinks}
        expandedMenu={expandedMenu}
        isSubscriber={isSubscriber}
        mobileMenuOpen={navigationState.mobileMenuOpen}
        mobileMenuToggleId={mobileMenuToggleId}
        mobilePanelId={mobilePanelId}
        mobileToggleRef={mobileToggleRef}
        searchPath={searchPath}
        searchSuggestions={searchSuggestions}
        onToggleMobileMenu={() => {
          dispatch({ type: "toggle_mobile_menu" });
        }}
      />

      <GlobalNavigationDesktopShell
        cartHref={cartHref}
        ctaLinks={ctaLinks}
        currentPath={activePath}
        expandedMenuPanel={
          hasExpandedMenu && navigationState.sectionsMenuOpen ? (
            <GlobalNavigationExpandedMenu expandedMenu={expandedMenu} />
          ) : undefined
        }
        hasExpandedMenu={hasExpandedMenu}
        isSubscriber={isSubscriber}
        openPrimaryDropdownLabel={navigationState.openPrimaryDropdownLabel}
        primaryMenu={primaryMenu}
        searchPath={searchPath}
        searchSuggestions={searchSuggestions}
        sectionsMenuOpen={navigationState.sectionsMenuOpen}
        showAuthLinks={showAuthLinks}
        showScrollBand={showScrollBand}
        utilityMenu={utilityMenu}
        onClosePrimaryDropdown={() => {
          dispatch({ type: "close_primary_dropdown" });
        }}
        onCloseSectionsMenu={() => {
          dispatch({ type: "close_sections_menu" });
        }}
        onTogglePrimaryDropdown={(label) => {
          dispatch({ type: "toggle_primary_dropdown", label });
        }}
        onToggleSectionsMenu={() => {
          dispatch({ type: "toggle_sections_menu" });
        }}
      />
    </GlobalNavigationHeader>
  );
}
