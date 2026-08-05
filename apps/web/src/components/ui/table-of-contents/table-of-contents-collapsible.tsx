"use client";

import * as CollapsiblePrimitive from "@radix-ui/react-collapsible";
import type { ComponentPropsWithRef } from "react";

import { ChevronDownIcon } from "@/components/icons/chevron-down";
import { ChevronUpIcon } from "@/components/icons/chevron-up";
import { cn } from "@/lib/cn";

export type TableOfContentsCollapsibleProps = Readonly<
  ComponentPropsWithRef<typeof CollapsiblePrimitive.Root>
>;

export const TableOfContentsCollapsible = (
  props: TableOfContentsCollapsibleProps,
) => <CollapsiblePrimitive.Root {...props} />;

TableOfContentsCollapsible.displayName = "TableOfContentsCollapsible";

export type TableOfContentsCollapsibleTriggerProps = Readonly<
  ComponentPropsWithRef<typeof CollapsiblePrimitive.Trigger>
>;

export const TableOfContentsCollapsibleTrigger = ({
  ref,
  className,
  children,
  ...props
}: TableOfContentsCollapsibleTriggerProps) => (
  <CollapsiblePrimitive.Trigger
    ref={ref}
    className={cn(
      "group focus-ring flex w-full cursor-pointer items-center justify-between gap-4 text-left",
      className,
    )}
    {...props}
  >
    <span className="heading-md-regular min-w-0 flex-1">{children}</span>
    <ChevronUpIcon
      aria-hidden="true"
      className="text-text-icon-primary size-4 shrink-0 group-data-[state=closed]:hidden"
    />
    <ChevronDownIcon
      aria-hidden="true"
      className="text-text-icon-primary size-4 shrink-0 group-data-[state=open]:hidden"
    />
  </CollapsiblePrimitive.Trigger>
);

TableOfContentsCollapsibleTrigger.displayName =
  "TableOfContentsCollapsibleTrigger";

export type TableOfContentsCollapsibleContentProps = Readonly<
  ComponentPropsWithRef<typeof CollapsiblePrimitive.Content>
>;

export const TableOfContentsCollapsibleContent = ({
  ref,
  className,
  children,
  ...props
}: TableOfContentsCollapsibleContentProps) => (
  <CollapsiblePrimitive.Content
    ref={ref}
    className={cn(
      "overflow-hidden",
      "data-[state=open]:motion-safe:animate-collapsible-down",
      "data-[state=closed]:motion-safe:animate-collapsible-up",
    )}
    {...props}
  >
    <div className={cn(className)}>{children}</div>
  </CollapsiblePrimitive.Content>
);

TableOfContentsCollapsibleContent.displayName =
  "TableOfContentsCollapsibleContent";
