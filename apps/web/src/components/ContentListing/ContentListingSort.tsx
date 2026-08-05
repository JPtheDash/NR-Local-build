"use client";

import { useT } from "next-i18next/client";

import { Dropdown } from "@/components/ui/dropdown/dropdown";
import type { ContentListSort } from "@/lib/content-list/request-schema";
import { CONTENT_LIST_SORTS } from "@/lib/content-list/request-schema";

export type ContentListingSortProps = Readonly<{
  value: ContentListSort;
  onChange: (value: ContentListSort) => void;
}>;

const SORT_VALUES: readonly string[] = CONTENT_LIST_SORTS;

const isContentListSort = (value: string): value is ContentListSort =>
  SORT_VALUES.includes(value);

export const ContentListingSort = ({
  value,
  onChange,
}: ContentListingSortProps) => {
  const { t } = useT("content-listing");

  return (
    <Dropdown
      className="md:w-auto"
      label={t("sortLabel")}
      onValueChange={(next) => {
        if (isContentListSort(next)) {
          onChange(next);
        }
      }}
      options={[
        { value: "newest", label: t("sortNewest") },
        { value: "oldest", label: t("sortOldest") },
      ]}
      value={value}
    />
  );
};

ContentListingSort.displayName = "ContentListingSort";
