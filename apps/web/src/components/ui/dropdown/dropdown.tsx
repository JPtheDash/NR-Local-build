"use client";

import * as SelectPrimitive from "@radix-ui/react-select";

import { ChevronDownIcon } from "@/components/icons/chevron-down";
import { cn } from "@/lib/cn";

const dropdownTriggerClassName = cn(
  "border-border-input-default bg-bg-input-default body-sm-regular text-text-input-base-selected hover:border-border-input-hover focus-visible:border-border-input-focused focus-visible:outline-border-input-focused inline-flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-sm border-[length:var(--border-width-thin)] border-solid py-2 px-3 focus-visible:outline-2 focus-visible:outline-offset-[4.5px] focus-visible:outline-dashed",
);

const dropdownContentClassName = cn(
  "border-border-input-default bg-bg-input-default z-10 min-w-(--radix-select-trigger-width) overflow-hidden rounded-sm border-[length:var(--border-width-thin)] border-solid drop-shadow-[0px_25px_25px_var(--box-shadow-2xl)]",
);

const dropdownItemClassName = cn(
  "body-sm-regular text-text-input-base-selected data-highlighted:bg-bg-input-hover flex cursor-pointer items-center px-3 py-2 outline-none select-none",
);

export type DropdownOption = Readonly<{
  value: string;
  label: string;
}>;

export type DropdownProps = Readonly<{
  value: string;
  onValueChange: (value: string) => void;
  options: readonly DropdownOption[];
  /** Accessible name for the control; render a visible label separately. */
  label: string;
  placeholder?: string;
  id?: string;
  className?: string;
}>;

export const Dropdown = ({
  value,
  onValueChange,
  options,
  label,
  placeholder,
  id,
  className,
}: DropdownProps) => (
  <SelectPrimitive.Root
    onValueChange={onValueChange}
    value={value === "" ? undefined : value}
  >
    <SelectPrimitive.Trigger
      aria-label={label}
      className={cn(dropdownTriggerClassName, className)}
      id={id}
    >
      <SelectPrimitive.Value placeholder={placeholder} />
      <SelectPrimitive.Icon asChild>
        <ChevronDownIcon className="text-text-input-icon-default shrink-0" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        className={dropdownContentClassName}
        position="popper"
        side="bottom"
        sideOffset={4}
      >
        <SelectPrimitive.Viewport className="max-h-[min(16rem,var(--radix-select-content-available-height))] overflow-y-auto">
          {options.map((option) => (
            <SelectPrimitive.Item
              key={option.value}
              className={dropdownItemClassName}
              value={option.value}
            >
              <SelectPrimitive.ItemText>
                {option.label}
              </SelectPrimitive.ItemText>
            </SelectPrimitive.Item>
          ))}
        </SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  </SelectPrimitive.Root>
);

Dropdown.displayName = "Dropdown";
