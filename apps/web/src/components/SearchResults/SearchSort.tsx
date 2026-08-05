"use client";

import { useSortBy } from "react-instantsearch";
import { useT } from "next-i18next/client";

import { SearchSortDropdown } from "@/components/SearchResults/SearchSortDropdown";

export type SearchSortProps = Readonly<{
  indexName: string;
}>;

export const SearchSort = ({ indexName }: SearchSortProps) => {
  const { t } = useT("content-listing");
  const { currentRefinement, options, refine } = useSortBy({
    items: [
      { value: indexName, label: t("sortByRelevance") },
      { value: `${indexName}_date_desc`, label: t("sortByNewest") },
      { value: `${indexName}_date_asc`, label: t("sortByOldest") },
    ],
  });

  return (
    <SearchSortDropdown
      options={options}
      value={currentRefinement}
      onChange={refine}
    />
  );
};

SearchSort.displayName = "SearchSort";
