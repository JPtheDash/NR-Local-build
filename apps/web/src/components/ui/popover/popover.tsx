"use client";

import * as PopoverPrimitive from "@radix-ui/react-popover";
import type { ComponentPropsWithRef } from "react";

import { cn } from "@/lib/cn";

/* eslint-disable react-refresh/only-export-components --
 * These exports are direct re-exports of Radix component references, which
 * the static-analysis rule can't tell apart from arbitrary values. They are
 * components; the rule's Fast Refresh concern doesn't apply here.
 */
export const Popover = PopoverPrimitive.Root;

export const PopoverTrigger = PopoverPrimitive.Trigger;

export const PopoverAnchor = PopoverPrimitive.Anchor;
/* eslint-enable react-refresh/only-export-components */

export type PopoverContentProps = Readonly<
  ComponentPropsWithRef<typeof PopoverPrimitive.Content>
>;

export const PopoverContent = ({
  ref,
  align = "start",
  sideOffset = 8,
  className,
  ...props
}: PopoverContentProps) => (
  <PopoverPrimitive.Portal>
    <PopoverPrimitive.Content
      ref={ref}
      align={align}
      sideOffset={sideOffset}
      className={cn(
        "z-10 outline-none",
        "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
        "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
        className,
      )}
      {...props}
    />
  </PopoverPrimitive.Portal>
);

PopoverContent.displayName = "PopoverContent";
