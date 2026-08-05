import Link from "next/link";
import type { ReactNode } from "react";
import { Fragment } from "react";
import { useT } from "next-i18next/client";

import type {
  ExpandedMenu,
  MenuItem,
  NavExpandedMenuSlot,
} from "@/components/GlobalNavigation/GlobalNavigation.types";
import { flattenNavColumnSlots } from "@/components/GlobalNavigation/global-navigation-utils";
import { GlobalNavigationAuthorItem } from "@/components/GlobalNavigation/GlobalNavigationAuthorItem";
import {
  GlobalNavigationDropdownLink,
  GlobalNavigationImageLink,
  GlobalNavigationLargeTextLink,
} from "@/components/GlobalNavigation/GlobalNavigationDropdownPanel";
import { GlobalNavigationFeaturedColumn } from "@/components/GlobalNavigation/GlobalNavigationFeaturedColumn";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";

const AUTHORS_VIEW_ALL_HREF = "/authors";

type GlobalNavigationExpandedMenuProps = Readonly<{
  expandedMenu: ExpandedMenu;
}>;

type ExpandedMenuBlockLayout = "desktop" | "mobile";

type ExpandedMenuSlotProps = Readonly<{
  slot: NavExpandedMenuSlot;
  layout?: ExpandedMenuBlockLayout;
}>;

type ExpandedMenuLinksProps = Readonly<{
  links: MenuItem[];
  showItemDividers?: boolean;
}>;

type ExpandedMenuLinkVariant = "dropdown" | "large";

type ExpandedMenuLinkItemProps = Readonly<{
  link: MenuItem;
  variant: ExpandedMenuLinkVariant;
}>;

function ExpandedMenuLinkItem({ link, variant }: ExpandedMenuLinkItemProps) {
  if (link.image == null) {
    return variant === "large" ? (
      <GlobalNavigationLargeTextLink
        href={link.href}
        label={link.label}
        openInNewTab={link.openInNewTab}
      />
    ) : (
      <GlobalNavigationDropdownLink
        href={link.href}
        label={link.label}
        openInNewTab={link.openInNewTab}
      />
    );
  }

  return (
    <GlobalNavigationImageLink
      href={link.href}
      image={link.image}
      imageAlt={link.imageAlt}
      label={link.label}
      openInNewTab={link.openInNewTab}
    />
  );
}

type ExpandedMenuSectionProps = Readonly<{
  layout: ExpandedMenuBlockLayout;
  title?: string;
  children: ReactNode;
}>;

function ExpandedMenuSection({
  layout,
  title,
  children,
}: ExpandedMenuSectionProps) {
  const isMobile = layout === "mobile";
  const sectionGapClassName = isMobile ? "gap-4" : "gap-6";
  const headingClassName = isMobile
    ? "heading-xs-medium text-text-base-primary"
    : "heading-sm-medium text-text-base-primary";

  return (
    <section className={cn("flex flex-col", sectionGapClassName)}>
      {title != null && title.length > 0 && (
        <h3 className={headingClassName}>{title}</h3>
      )}
      {children}
    </section>
  );
}

function ExpandedMenuLargeLinks({ links }: ExpandedMenuLinksProps) {
  return (
    <div className="flex w-full flex-col items-start gap-4">
      <Separator className="w-full" orientation="horizontal" />
      {links.map((link, index) => (
        <Fragment key={`${link.href}-${link.label}-${String(index)}`}>
          <ExpandedMenuLinkItem link={link} variant="large" />
          <Separator className="w-full" orientation="horizontal" />
        </Fragment>
      ))}
    </div>
  );
}

function ExpandedMenuLinks({
  links,
  showItemDividers = false,
}: ExpandedMenuLinksProps) {
  return (
    <ul className="flex list-none flex-col gap-4 p-0" role="list">
      {links.map((link, index) => (
        <li
          className="flex flex-col gap-4"
          key={`${link.href}-${link.label}-${String(index)}`}
        >
          <ExpandedMenuLinkItem link={link} variant="dropdown" />
          {showItemDividers && <Separator orientation="horizontal" />}
        </li>
      ))}
    </ul>
  );
}

export function ExpandedMenuSlot({
  slot,
  layout = "desktop",
}: ExpandedMenuSlotProps) {
  const { t } = useT("navigation");
  const isMobile = layout === "mobile";
  const sectionGapClassName = isMobile ? "gap-4" : "gap-6";
  const headingClassName = isMobile
    ? "heading-xs-medium text-text-base-primary"
    : "heading-sm-medium text-text-base-primary";

  if (slot.type === "featured") {
    return (
      <GlobalNavigationFeaturedColumn
        articles={slot.articles}
        columnImage={slot.image}
        columnImageAlt={slot.title}
        layout={layout}
        magazinePromo={slot.magazinePromo}
      />
    );
  }

  if (slot.type === "authorsList") {
    return (
      <section className={cn("flex flex-col", sectionGapClassName)}>
        <div className="flex items-center justify-between gap-2">
          {slot.title && <h3 className={headingClassName}>{slot.title}</h3>}
          <Link
            className={cn(
              "body-sm-regular-italic text-text-button-tertiary-base-default border-border-button-secondary-hover border-b border-solid",
              "focus-ring",
            )}
            href={AUTHORS_VIEW_ALL_HREF}
          >
            {t("authors.viewAll")}
          </Link>
        </div>
        <ul className="flex list-none flex-col gap-4 p-0" role="list">
          {slot.authors.map((author) => (
            <li key={`${author.href}-${author.firstName}-${author.lastName}`}>
              <GlobalNavigationAuthorItem author={author} />
            </li>
          ))}
        </ul>
      </section>
    );
  }

  const { title, links } = slot;
  const linksContent =
    slot.type === "largeLinksList" ? (
      <ExpandedMenuLargeLinks links={links} />
    ) : (
      <ExpandedMenuLinks
        links={links}
        showItemDividers={slot.type === "topicsList"}
      />
    );

  if (isMobile) {
    return linksContent;
  }

  return (
    <ExpandedMenuSection layout={layout} title={title}>
      {linksContent}
    </ExpandedMenuSection>
  );
}

export function GlobalNavigationExpandedMenu({
  expandedMenu,
}: GlobalNavigationExpandedMenuProps) {
  return (
    <div className="bg-bg-base-primary col-span-full flex w-full flex-col gap-4 pb-8">
      <Separator orientation="horizontal" />
      <div className="flex w-full items-stretch gap-9">
        {expandedMenu.columns.map((column, columnIndex) => {
          const slots = flattenNavColumnSlots(column);
          const columnId = `expanded-menu-column-${String(columnIndex)}`;

          return (
            <Fragment key={columnId}>
              <div className="flex min-w-0 flex-1 flex-col gap-6">
                {slots.map((slot, slotIndex) => (
                  <Fragment
                    key={`${columnId}-${slot.type}-${String(slotIndex)}`}
                  >
                    <ExpandedMenuSlot slot={slot} />
                    {slotIndex < slots.length - 1 && (
                      <Separator orientation="horizontal" />
                    )}
                  </Fragment>
                ))}
              </div>
              {columnIndex < expandedMenu.columns.length - 1 && (
                <Separator orientation="vertical" />
              )}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
