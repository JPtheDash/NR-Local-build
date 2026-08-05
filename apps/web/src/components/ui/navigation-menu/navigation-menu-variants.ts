import { cva } from "class-variance-authority";

import { cn } from "@/lib/cn";

export type NavigationMenuItemVariant = "dropdown" | "link";
export type NavigationMenuItemSize = "lg" | "sm" | "sm-md-weight";
export type NavigationMenuItemPresentationState =
  "default" | "hover" | "active" | "selected" | "expanded";

// `border-b` (not the bare `border` shorthand) so this survives merging with
// NavigationMenuLink's `border-0` reset — see GlobalNavigationDropdownLink for the same fix.
const navigationMenuItemBorderBoxClassName = cn(
  "rounded-base border-b border-solid pb-0.5",
  "border-border-navigation-default",
);

const navigationMenuItemLayoutClassName = cn("inline-flex items-center gap-1");

const navigationMenuTriggerInteractiveStatesClassName = cn(
  "hover:rounded-none hover:border-b-border-navigation-hover hover:text-text-navigation-base-hover",
  "active:rounded-none active:border-b-border-navigation-active active:text-text-navigation-base-active",
  "group-hover:rounded-none group-hover:border-b-border-navigation-hover group-hover:text-text-navigation-base-hover",
  "group-active:rounded-none group-active:border-b-border-navigation-active group-active:text-text-navigation-base-active",
);

export const navigationMenuItemHoverBorderClassName = cn(
  "border-b-border-navigation-hover text-text-navigation-base-hover",
);

export const navigationMenuItemActiveBorderClassName = cn(
  "border-b-border-navigation-active text-text-navigation-base-active",
);

const navigationMenuItemSelectedBorderClassName = cn(
  "border-b-border-navigation-selected text-text-navigation-base-selected",
);

const navigationMenuItemExpandedBorderClassName = cn(
  "border-b-border-navigation-expanded text-text-navigation-base-expanded",
);

export const navigationMenuItemPresentationVariants = cva(
  cn(navigationMenuItemLayoutClassName, navigationMenuItemBorderBoxClassName),
  {
    variants: {
      size: {
        lg: "body-sm-regular",
        sm: "body-xs-regular",
        "sm-md-weight": "body-xs-medium",
      },
      state: {
        default: cn(
          "text-text-navigation-base-default",
          navigationMenuTriggerInteractiveStatesClassName,
        ),
        selected: navigationMenuItemSelectedBorderClassName,
        expanded: navigationMenuItemExpandedBorderClassName,
        hover: navigationMenuItemHoverBorderClassName,
        active: navigationMenuItemActiveBorderClassName,
      },
    },
    defaultVariants: {
      size: "lg",
      state: "default",
    },
  },
);

export const navigationMenuTriggerVariants = cva(
  cn(
    navigationMenuItemLayoutClassName,
    navigationMenuItemBorderBoxClassName,
    "focus-ring",
  ),
  {
    variants: {
      size: {
        lg: "body-sm-regular",
        sm: "body-xs-regular",
        "sm-md-weight": "body-xs-medium",
      },
      isExpanded: {
        true: navigationMenuItemExpandedBorderClassName,
        false: "",
      },
      isSelected: {
        true: navigationMenuItemSelectedBorderClassName,
        false: "",
      },
    },
    compoundVariants: [
      {
        isExpanded: false,
        isSelected: false,
        className: cn(
          "text-text-navigation-base-default",
          navigationMenuTriggerInteractiveStatesClassName,
          "data-[state=open]:rounded-none data-[state=open]:border-b-border-navigation-expanded data-[state=open]:text-text-navigation-base-expanded",
        ),
      },
    ],
    defaultVariants: {
      size: "lg",
      isExpanded: false,
      isSelected: false,
    },
  },
);

export const navigationMenuLinkVariants = cva(
  cn(
    navigationMenuItemLayoutClassName,
    navigationMenuItemBorderBoxClassName,
    "focus-ring",
  ),
  {
    variants: {
      size: {
        lg: "body-sm-regular",
        sm: "body-xs-regular",
        "sm-md-weight": "body-xs-medium",
      },
      isSelected: {
        true: navigationMenuItemSelectedBorderClassName,
        false: cn(
          "text-text-navigation-base-default",
          navigationMenuTriggerInteractiveStatesClassName,
        ),
      },
    },
    defaultVariants: {
      size: "lg",
      isSelected: false,
    },
  },
);

export const primaryNavDropdownMenuItemSize: NavigationMenuItemSize = "lg";
