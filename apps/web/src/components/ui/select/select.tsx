"use client";

import * as SelectPrimitive from "@radix-ui/react-select";
import type { VariantProps } from "class-variance-authority";
import type { ComponentPropsWithRef } from "react";

import { CheckIcon } from "@/components/icons/check";
import { ChevronDownIcon } from "@/components/icons/chevron-down";
import { ChevronUpIcon } from "@/components/icons/chevron-up";
import { ScrollArea } from "@/components/ui/scroll-area/scroll-area";
import {
  selectContentClassName,
  selectItemClassName,
  selectLabelClassName,
  selectSeparatorClassName,
  selectTriggerVariants,
  selectViewportClassName,
} from "@/components/ui/select/select-variants";
import { cn } from "@/lib/cn";

/* eslint-disable react-refresh/only-export-components --
 * Direct re-exports of Radix component references (see popover.tsx). The
 * Fast Refresh rule can't tell these apart from arbitrary values, but they
 * are components.
 */
export const Select = SelectPrimitive.Root;

export const SelectGroup = SelectPrimitive.Group;

export const SelectValue = SelectPrimitive.Value;
/* eslint-enable react-refresh/only-export-components */

export type SelectTriggerProps = Readonly<
  ComponentPropsWithRef<typeof SelectPrimitive.Trigger> &
    VariantProps<typeof selectTriggerVariants>
>;

export const SelectTrigger = ({
  ref,
  className,
  status = "default",
  children,
  ...props
}: SelectTriggerProps) => (
  <SelectPrimitive.Trigger
    ref={ref}
    className={cn(selectTriggerVariants({ status }), className)}
    {...props}
  >
    {children}
    <SelectPrimitive.Icon asChild>
      <span className="text-text-input-icon-default shrink-0">
        <ChevronDownIcon className="group-data-[state=open]/select:hidden" />
        <ChevronUpIcon className="hidden group-data-[state=open]/select:block" />
      </span>
    </SelectPrimitive.Icon>
  </SelectPrimitive.Trigger>
);

SelectTrigger.displayName = "SelectTrigger";

export type SelectContentProps = Readonly<
  ComponentPropsWithRef<typeof SelectPrimitive.Content> & {
    viewportClassName?: string;
    scrollAreaClassName?: string;
  }
>;

export const SelectContent = ({
  ref,
  className,
  viewportClassName,
  scrollAreaClassName,
  position = "popper",
  sideOffset = 8,
  children,
  ...props
}: SelectContentProps) => (
  <SelectPrimitive.Portal>
    <SelectPrimitive.Content
      ref={ref}
      className={cn(selectContentClassName, className)}
      position={position}
      sideOffset={sideOffset}
      {...props}
    >
      {/* Radix's own viewport hides its scrollbar; reuse ScrollArea for the visible CTDS scrollbar. */}
      <ScrollArea
        className={cn("max-h-93.25 w-full", scrollAreaClassName)}
        type="always"
      >
        <SelectPrimitive.Viewport
          className={cn(selectViewportClassName, viewportClassName)}
        >
          {children}
        </SelectPrimitive.Viewport>
      </ScrollArea>
    </SelectPrimitive.Content>
  </SelectPrimitive.Portal>
);

SelectContent.displayName = "SelectContent";

export type SelectLabelProps = Readonly<
  ComponentPropsWithRef<typeof SelectPrimitive.Label>
>;

export const SelectLabel = ({ ref, className, ...props }: SelectLabelProps) => (
  <SelectPrimitive.Label
    ref={ref}
    className={cn(selectLabelClassName, className)}
    {...props}
  />
);

SelectLabel.displayName = "SelectLabel";

export type SelectItemProps = Readonly<
  ComponentPropsWithRef<typeof SelectPrimitive.Item> & {
    /** Renders a leading check on the selected item (Figma "Text - select"). */
    withIndicator?: boolean;
  }
>;

export const SelectItem = ({
  ref,
  className,
  children,
  withIndicator = false,
  ...props
}: SelectItemProps) => (
  <SelectPrimitive.Item
    ref={ref}
    className={cn(selectItemClassName, className)}
    {...props}
  >
    {withIndicator ? (
      <span className="flex size-4 shrink-0 items-center justify-center">
        <SelectPrimitive.ItemIndicator>
          <CheckIcon className="size-4" />
        </SelectPrimitive.ItemIndicator>
      </span>
    ) : null}
    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
  </SelectPrimitive.Item>
);

SelectItem.displayName = "SelectItem";

export type SelectSeparatorProps = Readonly<
  ComponentPropsWithRef<typeof SelectPrimitive.Separator>
>;

export const SelectSeparator = ({
  ref,
  className,
  ...props
}: SelectSeparatorProps) => (
  <SelectPrimitive.Separator
    ref={ref}
    className={cn(selectSeparatorClassName, className)}
    {...props}
  />
);

SelectSeparator.displayName = "SelectSeparator";
