"use client";

import { Fragment } from "react";
import { useT } from "next-i18next/client";

import { GlobalNavigationPromoActions } from "@/components/GlobalNavigation/GlobalNavigationPromoActions";
import type {
  CtaLink,
  ExpandedMenu,
  NavExpandedMenuSlot,
  NavigationCtaRole,
} from "@/components/GlobalNavigation/GlobalNavigation.types";
import { flattenExpandedMenuSlots } from "@/components/GlobalNavigation/global-navigation-utils";
import { ExpandedMenuSlot } from "@/components/GlobalNavigation/GlobalNavigationExpandedMenu";
import { GlobalNavigationSearch } from "@/components/GlobalNavigation/GlobalNavigationSearch";
import { mobileMenuSectionHeadingClassName } from "@/components/GlobalNavigation/global-navigation-variants";
import { Separator } from "@/components/ui/separator/separator";

type GlobalNavigationMobilePanelProps = Readonly<{
  expandedMenu: ExpandedMenu;
  ctaLinks?: CtaLink[];
  isSubscriber?: boolean;
  searchPath: string;
  searchSuggestions: string[];
}>;

const mobileCtaRoleOrder: Partial<Record<NavigationCtaRole, number>> = {
  subscribe: 0,
  donate: 1,
};

function reorderMobileCtaLinks(ctaLinks: CtaLink[]): CtaLink[] {
  return ctaLinks.toSorted(
    (a, b) =>
      (mobileCtaRoleOrder[a.role] ?? 2) - (mobileCtaRoleOrder[b.role] ?? 2),
  );
}

function MobileCtaRow({
  ctaLinks,
  isSubscriber,
}: Readonly<{
  ctaLinks: CtaLink[];
  isSubscriber: boolean;
}>) {
  return (
    <div className="border-border-base-primary flex w-full items-center border-y border-solid py-4">
      <GlobalNavigationPromoActions
        ctaLinks={reorderMobileCtaLinks(ctaLinks)}
        isSubscriber={isSubscriber}
      />
    </div>
  );
}

function MobileExpandedMenuSlot({
  slot,
}: Readonly<{
  slot: NavExpandedMenuSlot;
}>) {
  if (slot.type === "featured" || slot.type === "authorsList") {
    return <ExpandedMenuSlot layout="mobile" slot={slot} />;
  }

  if (slot.title != null && slot.title.length > 0) {
    return (
      <section className="flex flex-col gap-4">
        <h3 className={mobileMenuSectionHeadingClassName}>{slot.title}</h3>
        <ExpandedMenuSlot layout="mobile" slot={slot} />
      </section>
    );
  }

  return <ExpandedMenuSlot layout="mobile" slot={slot} />;
}

function MobileExpandedMenu({
  expandedMenu,
}: Readonly<{
  expandedMenu: ExpandedMenu;
}>) {
  const slots = flattenExpandedMenuSlots(expandedMenu);

  return (
    <div className="flex flex-col gap-4">
      {slots.map((slot, index) => (
        <Fragment key={`${slot.type}-${String(index)}`}>
          {index > 0 && <Separator orientation="horizontal" />}
          <MobileExpandedMenuSlot slot={slot} />
        </Fragment>
      ))}
    </div>
  );
}

export function GlobalNavigationMobilePanel({
  expandedMenu,
  ctaLinks,
  isSubscriber,
  searchPath,
  searchSuggestions,
}: GlobalNavigationMobilePanelProps) {
  const { t } = useT("navigation");
  const hasCtaLinks = (ctaLinks?.length ?? 0) > 0;

  return (
    <div className="bg-bg-base-primary flex w-full flex-col gap-6 px-5 py-4">
      <GlobalNavigationSearch
        placeholder={t("search.placeholder")}
        searchPath={searchPath}
        searchSuggestions={searchSuggestions}
      />

      {hasCtaLinks && (
        <MobileCtaRow
          ctaLinks={ctaLinks ?? []}
          isSubscriber={isSubscriber === true}
        />
      )}

      <MobileExpandedMenu expandedMenu={expandedMenu} />
    </div>
  );
}
