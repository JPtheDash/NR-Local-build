"use client";

import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import type { ComponentPropsWithRef } from "react";

import { cn } from "@/lib/cn";

import {
  radioGroupIndicatorClassName,
  radioGroupIndicatorDotClassName,
  radioGroupItemClassName,
  radioGroupRootClassName,
} from "./radio-group-variants";

export type RadioGroupProps = ComponentPropsWithRef<
  typeof RadioGroupPrimitive.Root
>;

export const RadioGroup = ({ className, ref, ...props }: RadioGroupProps) => (
  <RadioGroupPrimitive.Root
    ref={ref}
    className={cn(radioGroupRootClassName, className)}
    {...props}
  />
);

RadioGroup.displayName = "RadioGroup";

export type RadioGroupItemProps = ComponentPropsWithRef<
  typeof RadioGroupPrimitive.Item
>;

export const RadioGroupItem = ({
  className,
  onFocus,
  ref,
  ...props
}: RadioGroupItemProps) => (
  <RadioGroupPrimitive.Item
    ref={ref}
    className={cn(radioGroupItemClassName, "group/radio-item", className)}
    onFocus={(event) => {
      // Radix auto-selects a radio item on focus while an arrow key is
      // held (composeEventHandlers chain in RadioGroupItemTrigger).
      // Marking the event handled short-circuits that auto-click without
      // affecting Space/click selection (a separate onClick handler) or
      // Enter (already a no-op in Radix).
      event.preventDefault();
      onFocus?.(event);
    }}
    {...props}
  >
    <RadioGroupPrimitive.Indicator className={radioGroupIndicatorClassName}>
      <span className={radioGroupIndicatorDotClassName} />
    </RadioGroupPrimitive.Indicator>
  </RadioGroupPrimitive.Item>
);

RadioGroupItem.displayName = "RadioGroupItem";
