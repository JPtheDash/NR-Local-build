"use client";

import * as NavigationMenuPrimitive from "@radix-ui/react-navigation-menu";
import Link from "next/link";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { ChevronDownIcon } from "@/components/icons/chevron-down";
import { ChevronUpIcon } from "@/components/icons/chevron-up";
import {
  navigationMenuLinkVariants,
  navigationMenuTriggerVariants,
} from "@/components/ui/navigation-menu/navigation-menu-variants";
import type {
  NavigationMenuItemSize,
  NavigationMenuItemVariant,
} from "@/components/ui/navigation-menu/navigation-menu-variants";
import { getExternalLinkProps } from "@/lib/link/external-link";
import { cn } from "@/lib/cn";

export type {
  NavigationMenuItemPresentationState,
  NavigationMenuItemSize,
  NavigationMenuItemVariant,
} from "@/components/ui/navigation-menu/navigation-menu-variants";

/** Radix opens on pointer enter by default; use a large delay so only click activates. */
const navigationMenuClickOnlyDelayDuration = 1_000_000;

export type NavigationMenuProps = Readonly<
  ComponentPropsWithRef<typeof NavigationMenuPrimitive.Root> & {
    viewport?: boolean;
  }
>;

export const NavigationMenu = ({
  className,
  children,
  viewport = false,
  delayDuration = navigationMenuClickOnlyDelayDuration,
  ...props
}: NavigationMenuProps) => (
  <NavigationMenuPrimitive.Root
    data-slot="navigation-menu"
    data-viewport={viewport ? "true" : "false"}
    className={cn(
      "group/navigation-menu relative flex w-full max-w-none",
      // Radix's internal wrapper div around vertical/accordion content doesn't
      // fill the flex row on its own, which breaks trigger justify-between layout.
      "data-[orientation=vertical]:[&>div]:w-full",
      className,
    )}
    delayDuration={delayDuration}
    skipDelayDuration={0}
    {...props}
  >
    {children}
    {viewport && <NavigationMenuViewport />}
  </NavigationMenuPrimitive.Root>
);

NavigationMenu.displayName = "NavigationMenu";

export type NavigationMenuListProps = Readonly<
  ComponentPropsWithRef<typeof NavigationMenuPrimitive.List>
>;

export const NavigationMenuList = ({
  className,
  ...props
}: NavigationMenuListProps) => (
  <NavigationMenuPrimitive.List
    data-slot="navigation-menu-list"
    className={cn("flex list-none items-center p-0", className)}
    {...props}
  />
);

NavigationMenuList.displayName = "NavigationMenuList";

export type NavigationMenuItemProps = Readonly<
  ComponentPropsWithRef<typeof NavigationMenuPrimitive.Item>
>;

export const NavigationMenuItem = ({
  className,
  ...props
}: NavigationMenuItemProps) => (
  <NavigationMenuPrimitive.Item
    data-slot="navigation-menu-item"
    className={cn("relative", className)}
    {...props}
  />
);

NavigationMenuItem.displayName = "NavigationMenuItem";

export type NavigationMenuTriggerProps = Readonly<
  ComponentPropsWithRef<typeof NavigationMenuPrimitive.Trigger>
>;

export const NavigationMenuTrigger = ({
  className,
  ...props
}: NavigationMenuTriggerProps) => (
  <NavigationMenuPrimitive.Trigger
    data-slot="navigation-menu-trigger"
    className={cn(
      "m-0 border-0 bg-transparent p-0 font-[inherit] leading-[inherit] text-inherit",
      "inline-flex items-center outline-none",
      className,
    )}
    {...props}
  />
);

NavigationMenuTrigger.displayName = "NavigationMenuTrigger";

export type NavigationMenuLinkProps = Readonly<
  ComponentPropsWithRef<typeof NavigationMenuPrimitive.Link>
>;

export const NavigationMenuLink = ({
  className,
  ...props
}: NavigationMenuLinkProps) => (
  <NavigationMenuPrimitive.Link
    data-slot="navigation-menu-link"
    className={cn(
      "m-0 border-0 bg-transparent p-0 font-[inherit] leading-[inherit] text-inherit no-underline",
      "inline-flex items-center outline-none",
      className,
    )}
    {...props}
  />
);

NavigationMenuLink.displayName = "NavigationMenuLink";

export type NavigationMenuViewportProps = Readonly<
  ComponentPropsWithRef<typeof NavigationMenuPrimitive.Viewport>
>;

export const NavigationMenuViewport = ({
  className,
  ...props
}: NavigationMenuViewportProps) => (
  <div className="absolute top-full left-0 isolate z-50 flex w-full justify-center">
    <NavigationMenuPrimitive.Viewport
      data-slot="navigation-menu-viewport"
      className={cn(
        "relative mt-2 h-(--radix-navigation-menu-viewport-height) w-full origin-top overflow-hidden md:w-(--radix-navigation-menu-viewport-width)",
        className,
      )}
      {...props}
    />
  </div>
);

NavigationMenuViewport.displayName = "NavigationMenuViewport";

type NavigationMenuNavListProps = Readonly<{
  children: ReactNode;
  className?: string;
  listClassName?: string;
  orientation?: "horizontal" | "vertical";
  ariaLabel: string;
}>;

/** Minimal Radix root + list wrapper for standalone nav link rows. */
export function NavigationMenuNavList({
  children,
  className,
  listClassName,
  orientation = "horizontal",
  ariaLabel,
}: NavigationMenuNavListProps) {
  return (
    <NavigationMenu
      className={className}
      orientation={orientation}
      viewport={false}
      aria-label={ariaLabel}
    >
      <NavigationMenuList className={listClassName}>
        {children}
      </NavigationMenuList>
    </NavigationMenu>
  );
}

type NavMenuItemProps = Readonly<{
  label: string;
  variant?: NavigationMenuItemVariant;
  href?: string;
  ariaCurrentPage?: boolean;
  openInNewTab?: boolean;
  isExpanded?: boolean;
  withChevron?: boolean;
  size?: NavigationMenuItemSize;
}>;

type NavMenuItemLinkProps = Readonly<{
  label: string;
  href: string;
  ariaCurrentPage: boolean;
  openInNewTab: boolean;
  size: NavigationMenuItemSize;
}>;

function NavMenuItemLink({
  label,
  href,
  ariaCurrentPage,
  openInNewTab,
  size,
}: NavMenuItemLinkProps) {
  return (
    <NavigationMenuLink asChild>
      <Link
        aria-current={ariaCurrentPage ? "page" : undefined}
        className={navigationMenuLinkVariants({
          size,
          isSelected: ariaCurrentPage,
        })}
        href={href}
        {...getExternalLinkProps(href, openInNewTab)}
      >
        {label}
      </Link>
    </NavigationMenuLink>
  );
}

type NavMenuItemTriggerProps = Readonly<{
  label: string;
  isExpanded: boolean;
  isCurrentPage: boolean;
  showChevron: boolean;
  size: NavigationMenuItemSize;
}>;

function NavMenuItemTrigger({
  label,
  isExpanded,
  isCurrentPage,
  showChevron,
  size,
}: NavMenuItemTriggerProps) {
  const triggerClassName = navigationMenuTriggerVariants({
    size,
    isExpanded,
    isSelected: isCurrentPage,
  });

  return (
    <NavigationMenuTrigger
      className={cn(triggerClassName, "group cursor-pointer whitespace-nowrap")}
    >
      {label}
      {showChevron &&
        (isExpanded ? (
          <ChevronUpIcon className="size-4 shrink-0" />
        ) : (
          <>
            <ChevronDownIcon className="size-4 shrink-0 group-data-[state=open]:hidden" />
            <ChevronUpIcon className="hidden size-4 shrink-0 group-data-[state=open]:inline-block" />
          </>
        ))}
    </NavigationMenuTrigger>
  );
}

/**
 * Figma Nav Menu Item — Radix trigger/link with NR navigation tokens.
 * Use inside `NavigationMenuItem` within a `NavigationMenu` / `NavigationMenuNavList`.
 */
export function NavMenuItem({
  label,
  variant,
  href,
  ariaCurrentPage = false,
  openInNewTab = false,
  isExpanded = false,
  withChevron = false,
  size = "lg",
}: NavMenuItemProps) {
  const resolvedVariant = variant ?? (href == null ? "dropdown" : "link");
  const isLinkVariant = resolvedVariant === "link" && href != null;
  const showChevron =
    withChevron || (resolvedVariant === "dropdown" && !isLinkVariant);

  if (isLinkVariant) {
    return (
      <NavMenuItemLink
        ariaCurrentPage={ariaCurrentPage}
        href={href}
        label={label}
        openInNewTab={openInNewTab}
        size={size}
      />
    );
  }

  return (
    <NavMenuItemTrigger
      isCurrentPage={ariaCurrentPage}
      isExpanded={isExpanded}
      label={label}
      showChevron={showChevron}
      size={size}
    />
  );
}

NavMenuItem.displayName = "NavMenuItem";
