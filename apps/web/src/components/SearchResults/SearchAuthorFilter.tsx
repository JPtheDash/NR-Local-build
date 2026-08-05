"use client";

import { useRefinementList } from "react-instantsearch";
import { useT } from "next-i18next/client";

import { SearchFilterDropdown } from "@/components/SearchResults/SearchFilterDropdown";
import { toggledValues } from "@/components/SearchResults/toggled-values";
import { useAuthorLookup } from "@/components/SearchResults/use-author-lookup";

export const SearchAuthorFilter = () => {
  const { t } = useT("content-listing");
  const { items, refine } = useRefinementList({
    // Facets on the stable person id, not the display name, so a person
    // rename doesn't require a reindex of every article they wrote.
    attribute: "authorIds",
    operator: "or",
    sortBy: ["count:desc", "name:asc"],
  });
  const authorsById = useAuthorLookup(items.map((item) => item.value));
  const selectedValues = items
    .filter((item) => item.isRefined)
    .map((item) => item.value);

  return (
    <SearchFilterDropdown
      label={t("filterByAuthor")}
      options={items.map((item) => ({
        value: item.value,
        label: authorsById.get(item.value)?.name ?? item.label,
        count: item.count,
      }))}
      selectedValues={selectedValues}
      onChange={(nextValues) =>
        toggledValues(selectedValues, nextValues).forEach(refine)
      }
    />
  );
};

SearchAuthorFilter.displayName = "SearchAuthorFilter";
