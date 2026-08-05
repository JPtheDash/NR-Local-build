"use client";

import { useT } from "next-i18next/client";

import { ChevronDownIcon } from "@/components/icons/chevron-down";
import {
  RadioGroup,
  RadioGroupOption,
} from "@/components/ui/radio-group/radio-group";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover/popover";
import { cn } from "@/lib/cn";

export type SearchSortOption = Readonly<{
  value: string;
  label: string;
}>;

export type SearchSortDropdownProps = Readonly<{
  options: SearchSortOption[];
  value: string;
  onChange: (value: string) => void;
  /** Shows a fixed "Sort by" trigger; the selected value stays in the accessible name. */
  compactTrigger?: boolean;
}>;

export const SearchSortDropdown = ({
  options,
  value,
  onChange,
  compactTrigger = false,
}: SearchSortDropdownProps) => {
  const { t } = useT("content-listing");
  const selected = options.find((option) => option.value === value);
  const label =
    selected == null
      ? t("sortLabel")
      : t("sortLabelWithValue", { value: selected.label });

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={compactTrigger ? label : undefined}
          className={cn(
            "body-sm-regular border-border-input-selected flex h-10 shrink-0 items-center gap-2 rounded-sm border bg-transparent px-3 py-2 whitespace-nowrap",
            "data-[state=open]:border-border-input-focused",
          )}
        >
          {compactTrigger ? t("sortLabel") : label}
          <ChevronDownIcon className="shrink-0" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="border-border-input-default bg-bg-base-primary flex w-56 flex-col rounded-md border p-4 shadow-lg">
        <RadioGroup value={value} onValueChange={onChange}>
          {options.map((option) => (
            <RadioGroupOption
              key={option.value}
              value={option.value}
              label={option.label}
            />
          ))}
        </RadioGroup>
      </PopoverContent>
    </Popover>
  );
};

SearchSortDropdown.displayName = "SearchSortDropdown";
