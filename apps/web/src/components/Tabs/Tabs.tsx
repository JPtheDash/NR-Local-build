"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";
import Image from "next/image";
import type { ReactNode } from "react";

import {
  getTabsListClassName,
  getTabsTriggerClassName,
  getTabsTriggerInnerClassName,
  getTabsTriggerLabelClassName,
  tabsTriggerIconWrapperClassName,
  tabsTriggerImageClassName,
} from "@/components/Tabs/tabs-variants";
import type {
  TabsSurfaceVariant,
  TabsVariant,
} from "@/components/Tabs/tabs-variants";
import { cn } from "@/lib/cn";

export type TabItem = Readonly<{
  value: string;
  label: string;
  content?: ReactNode;
  disabled?: boolean;
  iconBefore?: ReactNode;
  iconAfter?: ReactNode;
  image?: string;
  compact?: boolean;
}>;

export type TabsProps = Readonly<{
  items: readonly TabItem[];
  /** Accessible name for the tablist. */
  listLabel?: string;
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  activationMode?: "manual" | "automatic";
  variant?: TabsVariant;
  className?: string;
  listClassName?: string;
  panelClassName?: string;
}>;

function resolveDefaultValue(
  defaultValue: string | undefined,
  items: readonly TabItem[],
) {
  if (defaultValue != null) {
    return defaultValue;
  }
  return items[0]?.value;
}

function TabTriggerContent({
  item,
  variant,
}: Readonly<{ item: TabItem; variant: TabsSurfaceVariant }>) {
  return (
    <span className={getTabsTriggerInnerClassName(variant, item.compact)}>
      {variant === "rectangular" && item.image ? (
        <span className={tabsTriggerImageClassName}>
          <Image
            alt=""
            className="object-cover"
            fill
            sizes="40px"
            src={item.image}
          />
        </span>
      ) : null}
      {item.iconBefore ? (
        <span className={tabsTriggerIconWrapperClassName}>
          {item.iconBefore}
        </span>
      ) : null}
      <span className={getTabsTriggerLabelClassName(variant, item.compact)}>
        {item.label}
      </span>
      {item.iconAfter ? (
        <span className={tabsTriggerIconWrapperClassName}>
          {item.iconAfter}
        </span>
      ) : null}
    </span>
  );
}

export const Tabs = ({
  items,
  listLabel,
  defaultValue,
  value,
  onValueChange,
  activationMode = "manual",
  variant = "round",
  className,
  listClassName,
  panelClassName,
}: TabsProps) => {
  const resolvedDefaultValue = resolveDefaultValue(defaultValue, items);

  return (
    <TabsPrimitive.Root
      activationMode={activationMode}
      className={cn(className)}
      defaultValue={value == null ? resolvedDefaultValue : undefined}
      onValueChange={onValueChange}
      value={value}
    >
      <TabsPrimitive.List
        aria-label={listLabel}
        className={cn(getTabsListClassName(variant), listClassName)}
      >
        {items.map((item) => (
          <TabsPrimitive.Trigger
            key={item.value}
            className={getTabsTriggerClassName(variant)}
            disabled={item.disabled}
            value={item.value}
          >
            {variant === "underline" ? (
              <>
                {item.iconBefore}
                {item.label}
                {item.iconAfter}
              </>
            ) : (
              <TabTriggerContent item={item} variant={variant} />
            )}
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>
      {items.map((item) =>
        item.content == null ? null : (
          <TabsPrimitive.Content
            key={item.value}
            className={cn(panelClassName)}
            value={item.value}
          >
            {item.content}
          </TabsPrimitive.Content>
        ),
      )}
    </TabsPrimitive.Root>
  );
};

Tabs.displayName = "Tabs";
