"use client";

import { useId } from "react";
import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";
import { ChevronDownIcon } from "@/components/icons/chevron-down";
import { Checkbox } from "@/components/ui/checkbox/checkbox";
import { Label } from "@/components/Label/Label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover/popover";
import { cn } from "@/lib/cn";

export type SearchFilterOption = Readonly<{
  value: string;
  label: string;
  count?: number;
}>;

export type SearchFilterDropdownProps = Readonly<{
  label: string;
  options: SearchFilterOption[];
  selectedValues: string[];
  onChange: (values: string[]) => void;
}>;

function toggleValue(values: string[], value: string): string[] {
  return values.includes(value)
    ? values.filter((selected) => selected !== value)
    : [...values, value];
}

export const SearchFilterDropdown = ({
  label,
  options,
  selectedValues,
  onChange,
}: SearchFilterDropdownProps) => {
  const { t } = useT("content-listing");
  const baseId = useId();
  const hasSelection = selectedValues.length > 0;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "body-sm-regular border-border-input-selected flex h-10 shrink-0 items-center gap-2 rounded-sm border bg-transparent px-3 py-2 whitespace-nowrap",
            "data-[state=open]:border-border-input-focused",
          )}
        >
          {hasSelection
            ? t("filterLabelWithCount", {
                label,
                count: selectedValues.length,
              })
            : label}
          <ChevronDownIcon className="shrink-0" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="border-border-input-default bg-bg-base-primary flex w-64 flex-col gap-3 rounded-md border p-4 shadow-lg">
        <ul role="list" className="flex list-none flex-col gap-3 p-0">
          {options.map((option) => {
            const id = `${baseId}-${option.value}`;
            return (
              <li key={option.value} className="flex items-start gap-2">
                <Checkbox
                  id={id}
                  checked={selectedValues.includes(option.value)}
                  onCheckedChange={() =>
                    onChange(toggleValue(selectedValues, option.value))
                  }
                />
                <Label htmlFor={id} size="md" className="flex-1">
                  {option.label}
                  {option.count != null && (
                    <span className="text-text-base-secondary">
                      {" "}
                      {t("optionCount", { count: option.count })}
                    </span>
                  )}
                </Label>
              </li>
            );
          })}
        </ul>
        {hasSelection && (
          <Button
            variant="tertiary"
            size="sm"
            onClick={() => onChange([])}
            className="self-start"
          >
            {t("clearFilters")}
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
};

SearchFilterDropdown.displayName = "SearchFilterDropdown";
