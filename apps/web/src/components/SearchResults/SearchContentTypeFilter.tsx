"use client";

import { useRefinementList } from "react-instantsearch";
import { useT } from "next-i18next/client";

import { SearchFilterDropdown } from "@/components/SearchResults/SearchFilterDropdown";
import { toggledValues } from "@/components/SearchResults/toggled-values";

type ContentTypeTranslator = (key: string) => string;

const CONTENT_TYPE_LABEL_KEYS: Record<string, string> = {
  article: "contentTypeArticle",
  video: "contentTypeVideo",
  podcast: "contentTypePodcast",
};

function contentTypeLabel(t: ContentTypeTranslator, value: string): string {
  const key = CONTENT_TYPE_LABEL_KEYS[value];
  return key ? t(key) : value;
}

export const SearchContentTypeFilter = () => {
  const { t } = useT("content-listing");
  const { items, refine } = useRefinementList({
    attribute: "articleType",
    operator: "or",
  });
  const selectedValues = items
    .filter((item) => item.isRefined)
    .map((item) => item.value);

  return (
    <SearchFilterDropdown
      label={t("filterByContentType")}
      options={items.map((item) => ({
        value: item.value,
        label: contentTypeLabel(t, item.value),
        count: item.count,
      }))}
      selectedValues={selectedValues}
      onChange={(nextValues) =>
        toggledValues(selectedValues, nextValues).forEach(refine)
      }
    />
  );
};

SearchContentTypeFilter.displayName = "SearchContentTypeFilter";
