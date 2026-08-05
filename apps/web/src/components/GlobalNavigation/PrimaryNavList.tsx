"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useCallback, useEffect, useRef } from "react";
import { useT } from "next-i18next/client";

import type {
  MenuItem,
  PrimaryMenu,
  PrimaryMenuItem,
} from "@/components/GlobalNavigation/GlobalNavigation.types";
import { isGlobalNavigationPrimaryDropdown } from "@/components/GlobalNavigation/GlobalNavigation.types";
import { isCurrentNavigationPath } from "@/components/GlobalNavigation/global-navigation-utils";
import { GlobalNavigationDropdownPanel } from "@/components/GlobalNavigation/GlobalNavigationDropdownPanel";
import type { PrimaryNavVerticalAppearance } from "@/components/GlobalNavigation/primary-nav-list-variants";
import {
  primaryNavDropdownCloseDelayMs,
  primaryNavDropdownPanelVariants,
  primaryNavHorizontalRowClassName,
  primaryNavVerticalNestedLinkVariants,
  primaryNavVerticalTopLevelLinkVariants,
  primaryNavVerticalTriggerVariants,
} from "@/components/GlobalNavigation/primary-nav-list-variants";
import {
  Root as Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@radix-ui/react-collapsible";
import {
  navigationMenuLinkVariants,
  navigationMenuTriggerVariants,
  primaryNavDropdownMenuItemSize,
} from "@/components/ui/navigation-menu/navigation-menu-variants";
import { ChevronDownIcon } from "@/components/icons/chevron-down";
import { ChevronUpIcon } from "@/components/icons/chevron-up";
import { cn } from "@/lib/cn";
import { getExternalLinkProps } from "@/lib/link/external-link";

type NavListAppearance = PrimaryNavVerticalAppearance;

function NavDisclosureChevrons() {
  return (
    <>
      <ChevronDownIcon className="size-4 shrink-0 group-data-[state=open]:hidden" />
      <ChevronUpIcon className="hidden size-4 shrink-0 group-data-[state=open]:inline-block" />
    </>
  );
}

type PrimaryNavVerticalDisclosureBodyProps = Readonly<{
  appearance: NavListAppearance;
  sectionHref: string;
  links: MenuItem[];
}>;

function PrimaryNavVerticalDisclosureBody({
  appearance,
  sectionHref,
  links,
}: PrimaryNavVerticalDisclosureBodyProps) {
  const { t } = useT("navigation");
  const linkTextClassName = primaryNavVerticalNestedLinkVariants({
    appearance,
  });

  return (
    <>
      <Link className={linkTextClassName} href={sectionHref}>
        {t("primaryNav.viewAll")}
      </Link>
      {links.map((link, linkIndex) => (
        <Link
          className={linkTextClassName}
          href={link.href}
          key={`${link.href}-${link.label}-${String(linkIndex)}`}
          {...getExternalLinkProps(link.href, link.openInNewTab)}
        >
          {link.label}
        </Link>
      ))}
    </>
  );
}

type PrimaryNavVerticalDisclosureProps = Readonly<{
  label: string;
  sectionHref: string;
  links: MenuItem[];
  appearance: NavListAppearance;
  defaultOpen?: boolean;
}>;

function PrimaryNavVerticalDisclosure({
  label,
  sectionHref,
  links,
  appearance,
  defaultOpen,
}: PrimaryNavVerticalDisclosureProps) {
  return (
    <Collapsible defaultOpen={defaultOpen}>
      <CollapsibleTrigger
        className={primaryNavVerticalTriggerVariants({ appearance })}
      >
        <span>{label}</span>
        <NavDisclosureChevrons />
      </CollapsibleTrigger>
      <CollapsibleContent className="flex flex-col gap-4 py-4 pl-6">
        <PrimaryNavVerticalDisclosureBody
          appearance={appearance}
          links={links}
          sectionHref={sectionHref}
        />
      </CollapsibleContent>
    </Collapsible>
  );
}

type NavAccordionSectionProps = Readonly<{
  label: string;
  sectionHref: string;
  links: MenuItem[];
  appearance?: NavListAppearance;
  defaultOpen?: boolean;
}>;

export function NavAccordionSection({
  label,
  sectionHref,
  links,
  appearance = "navigation",
  defaultOpen = false,
}: NavAccordionSectionProps) {
  if (links.length === 0) {
    return (
      <Link
        className={primaryNavVerticalTopLevelLinkVariants({ appearance })}
        href={sectionHref}
      >
        {label}
      </Link>
    );
  }

  return (
    <PrimaryNavVerticalDisclosure
      appearance={appearance}
      defaultOpen={defaultOpen}
      label={label}
      links={links}
      sectionHref={sectionHref}
    />
  );
}

type PrimaryNavListHorizontalProps = Readonly<{
  items: PrimaryMenu[];
  currentPath?: string;
  openPrimaryDropdownLabel: string | null;
  onTogglePrimaryDropdown: (label: string) => void;
  onClosePrimaryDropdown: () => void;
  leadingSlot?: ReactNode;
  className?: string;
}>;

type PrimaryNavListVerticalProps = Readonly<{
  items: PrimaryMenu[];
  appearance?: NavListAppearance;
  className?: string;
}>;

type PrimaryNavListProps =
  | (PrimaryNavListHorizontalProps & { orientation?: "horizontal" })
  | (PrimaryNavListVerticalProps & { orientation: "vertical" });

function resolvePrimaryNavDropdownAlign(
  index: number,
  itemCount: number,
): "start" | "end" {
  return index === itemCount - 1 && itemCount > 1 ? "end" : "start";
}

type HorizontalPrimaryNavDropdownItemProps = Readonly<{
  item: PrimaryMenuItem;
  isOpen: boolean;
  dropdownAlign: "start" | "end";
  currentPath?: string;
  onTogglePrimaryDropdown: (label: string) => void;
}>;

function HorizontalPrimaryNavDropdownItem({
  item,
  isOpen,
  dropdownAlign,
  currentPath,
  onTogglePrimaryDropdown,
}: HorizontalPrimaryNavDropdownItemProps) {
  return (
    <li className="relative">
      <Collapsible
        open={isOpen}
        onOpenChange={(nextOpen) => {
          if (nextOpen !== isOpen) {
            onTogglePrimaryDropdown(item.label);
          }
        }}
      >
        <CollapsibleTrigger
          className={cn(
            "group m-0 inline-flex cursor-pointer items-center bg-transparent p-0 font-[inherit] leading-[inherit] whitespace-nowrap text-inherit outline-none",
            navigationMenuTriggerVariants({
              size: primaryNavDropdownMenuItemSize,
              isExpanded: isOpen,
              isSelected: false,
            }),
          )}
        >
          {item.label}
          <NavDisclosureChevrons />
        </CollapsibleTrigger>
        <CollapsibleContent
          className={cn(
            "absolute top-full z-50 pt-2",
            primaryNavDropdownPanelVariants({ dropdownAlign }),
          )}
        >
          <GlobalNavigationDropdownPanel
            currentPath={currentPath}
            links={[
              { label: item.label, href: item.sectionHref },
              ...item.children,
            ]}
          />
        </CollapsibleContent>
      </Collapsible>
    </li>
  );
}

type HorizontalPrimaryNavLinkItemProps = Readonly<{
  item: MenuItem;
  currentPath?: string;
}>;

function HorizontalPrimaryNavLinkItem({
  item,
  currentPath,
}: HorizontalPrimaryNavLinkItemProps) {
  const isSelected = isCurrentNavigationPath(item.href, currentPath);

  return (
    <li>
      <Link
        aria-current={isSelected ? "page" : undefined}
        className={navigationMenuLinkVariants({
          size: primaryNavDropdownMenuItemSize,
          isSelected,
        })}
        href={item.href}
        {...getExternalLinkProps(item.href, item.openInNewTab)}
      >
        {item.label}
      </Link>
    </li>
  );
}

function PrimaryNavListHorizontal({
  items,
  currentPath,
  openPrimaryDropdownLabel,
  onTogglePrimaryDropdown,
  onClosePrimaryDropdown,
  leadingSlot,
  className,
}: PrimaryNavListHorizontalProps) {
  const hasOpenDropdown = openPrimaryDropdownLabel != null;
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onClosePrimaryDropdownRef = useRef(onClosePrimaryDropdown);

  const cancelScheduledClose = useCallback(() => {
    if (closeTimeoutRef.current != null) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
  }, []);

  const scheduleClose = useCallback(() => {
    cancelScheduledClose();
    closeTimeoutRef.current = setTimeout(() => {
      closeTimeoutRef.current = null;
      onClosePrimaryDropdownRef.current();
    }, primaryNavDropdownCloseDelayMs);
  }, [cancelScheduledClose]);

  useEffect(() => {
    onClosePrimaryDropdownRef.current = onClosePrimaryDropdown;
  }, [onClosePrimaryDropdown]);

  useEffect(() => {
    if (!hasOpenDropdown) {
      cancelScheduledClose();
    }

    return cancelScheduledClose;
  }, [cancelScheduledClose, hasOpenDropdown]);

  return (
    <div className={cn(primaryNavHorizontalRowClassName, className)}>
      {leadingSlot}
      <ul
        className="flex min-w-0 flex-1 list-none items-center justify-start gap-x-8 gap-y-2 p-0"
        role="list"
        onPointerEnter={cancelScheduledClose}
        onPointerLeave={(event) => {
          if (!hasOpenDropdown) {
            return;
          }

          const { relatedTarget } = event;
          if (
            relatedTarget instanceof Node &&
            event.currentTarget.contains(relatedTarget)
          ) {
            return;
          }

          scheduleClose();
        }}
      >
        {items.map((item, index) =>
          isGlobalNavigationPrimaryDropdown(item) ? (
            <HorizontalPrimaryNavDropdownItem
              key={item.label}
              currentPath={currentPath}
              dropdownAlign={resolvePrimaryNavDropdownAlign(
                index,
                items.length,
              )}
              isOpen={openPrimaryDropdownLabel === item.label}
              item={item}
              onTogglePrimaryDropdown={onTogglePrimaryDropdown}
            />
          ) : (
            <HorizontalPrimaryNavLinkItem
              key={`${item.href}-${item.label}`}
              currentPath={currentPath}
              item={item}
            />
          ),
        )}
      </ul>
    </div>
  );
}

function PrimaryNavListVertical({
  items,
  appearance = "navigation",
  className,
}: PrimaryNavListVerticalProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <nav aria-label="Primary navigation" className={className}>
      <ul className="flex w-full list-none flex-col gap-4 p-0" role="list">
        {items.map((item) => (
          <li
            className="w-full"
            key={
              isGlobalNavigationPrimaryDropdown(item)
                ? item.label
                : `${item.href}-${item.label}`
            }
          >
            {isGlobalNavigationPrimaryDropdown(item) ? (
              <PrimaryNavVerticalDisclosure
                appearance={appearance}
                label={item.label}
                links={item.children}
                sectionHref={item.sectionHref}
              />
            ) : (
              <Link
                className={primaryNavVerticalTopLevelLinkVariants({
                  appearance,
                })}
                href={item.href}
                {...getExternalLinkProps(item.href, item.openInNewTab)}
              >
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function PrimaryNavList(props: PrimaryNavListProps) {
  if (props.orientation === "vertical") {
    return <PrimaryNavListVertical {...props} />;
  }

  return <PrimaryNavListHorizontal {...props} />;
}
