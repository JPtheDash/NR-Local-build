"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { useT } from "next-i18next/client";

import { ArrowRightIcon } from "@/components/icons/arrow-right";
import { Input } from "@/components/ui/input/input";
import { cn } from "@/lib/cn";

type GlobalNavigationSearchProps = Readonly<{
  searchPath: string;
  searchSuggestions: string[];
  placeholder?: string;
  className?: string;
}>;

export function GlobalNavigationSearch({
  searchPath,
  searchSuggestions,
  placeholder,
  className,
}: GlobalNavigationSearchProps) {
  const { t } = useT("navigation");
  const inputId = useId();
  const listId = `${inputId}-suggestions`;
  const [query, setQuery] = useState("");
  const [isActive, setIsActive] = useState(false);
  const resolvedPlaceholder = placeholder ?? t("search.placeholder");
  const searchLabel = t("search.label");

  const filteredSuggestions =
    query.trim().length === 0
      ? searchSuggestions.slice(0, 6)
      : searchSuggestions
          .filter((term) =>
            term.toLowerCase().includes(query.trim().toLowerCase()),
          )
          .slice(0, 6);

  const showSuggestions = isActive && filteredSuggestions.length > 0;

  return (
    <div className={cn("relative w-full", className)}>
      <form action={searchPath} method="get" role="search">
        <Input
          aria-autocomplete="list"
          aria-controls={showSuggestions ? listId : undefined}
          className="[&_label]:sr-only"
          hideFocusRing
          id={inputId}
          label={searchLabel}
          name="q"
          placeholder={isActive ? undefined : resolvedPlaceholder}
          value={query}
          onBlur={() => {
            setIsActive(false);
          }}
          onChange={(event) => {
            setQuery(event.target.value);
          }}
          onClear={() => {
            setQuery("");
          }}
          onFocus={() => {
            setIsActive(true);
          }}
        />
      </form>
      {showSuggestions && (
        <ul
          // --shadow-md only carries a color, not a full box-shadow shorthand, so `shadow-md` is a no-op; see PlanCard.tsx's `drop-shadow-[...]` workaround.
          className="border-border-separator-default bg-bg-base-tertiary rounded-base absolute z-50 mt-1 w-full list-none border border-solid p-4 drop-shadow-[0px_8px_8px_var(--box-shadow-md)]"
          id={listId}
          role="list"
        >
          {filteredSuggestions.map((term) => (
            <li key={term}>
              <Link
                className={cn(
                  "body-sm-regular text-text-navigation-base-default hover:bg-bg-menu-hover rounded-base focus-ring flex w-full flex-wrap items-center px-3 py-2",
                )}
                href={`${searchPath}?q=${encodeURIComponent(term)}`}
              >
                {term}
                <ArrowRightIcon className="text-text-icon-primary size-4" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
