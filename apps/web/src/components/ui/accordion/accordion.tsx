"use client";

import * as AccordionPrimitive from "@radix-ui/react-accordion";
import type { ComponentPropsWithRef } from "react";

import { ChevronDownIcon } from "@/components/icons/chevron-down";
import { cn } from "@/lib/cn";

export type AccordionProps = Readonly<
  ComponentPropsWithRef<typeof AccordionPrimitive.Root>
>;

export const Accordion = (props: AccordionProps) => (
  <AccordionPrimitive.Root {...props} />
);

Accordion.displayName = "Accordion";

export type AccordionItemProps = Readonly<
  ComponentPropsWithRef<typeof AccordionPrimitive.Item>
>;

export const AccordionItem = ({
  ref,
  className,
  ...props
}: AccordionItemProps) => (
  <AccordionPrimitive.Item
    ref={ref}
    className={cn("border-border-base-primary border-b", className)}
    {...props}
  />
);

AccordionItem.displayName = "AccordionItem";

export type AccordionTriggerProps = Readonly<
  ComponentPropsWithRef<typeof AccordionPrimitive.Trigger>
>;

export const AccordionTrigger = ({
  ref,
  className,
  children,
  ...props
}: AccordionTriggerProps) => (
  <AccordionPrimitive.Header className="flex">
    <AccordionPrimitive.Trigger
      ref={ref}
      className={cn(
        "group flex flex-1 cursor-pointer items-center gap-6 py-4 text-left",
        "focus-visible:outline-border-focus-outer focus-visible:outline-2 focus-visible:outline-offset-2",
        className,
      )}
      {...props}
    >
      <span className="heading-sm-regular min-w-0 flex-1">{children}</span>
      <ChevronDownIcon
        className="text-text-icon-primary size-4 shrink-0 group-data-[state=open]:-rotate-180 motion-safe:transition-transform motion-safe:duration-200"
        aria-hidden="true"
      />
    </AccordionPrimitive.Trigger>
  </AccordionPrimitive.Header>
);

AccordionTrigger.displayName = "AccordionTrigger";

export type AccordionContentProps = Readonly<
  ComponentPropsWithRef<typeof AccordionPrimitive.Content>
>;

export const AccordionContent = ({
  ref,
  className,
  children,
  ...props
}: AccordionContentProps) => (
  <AccordionPrimitive.Content
    ref={ref}
    className={cn(
      "overflow-hidden",
      "data-[state=open]:motion-safe:animate-accordion-down",
      "data-[state=closed]:motion-safe:animate-accordion-up",
    )}
    {...props}
  >
    <div
      className={cn("body-md-regular text-text-base-secondary pb-4", className)}
    >
      {children}
    </div>
  </AccordionPrimitive.Content>
);

AccordionContent.displayName = "AccordionContent";
