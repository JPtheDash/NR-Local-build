"use client";

import { useCallback, useState } from "react";
import { useSearchBox } from "react-instantsearch";
import { useT } from "next-i18next/client";

import { writeSearchQueryParam } from "@/components/ContentListing/search-query-param";
import { Input } from "@/components/ui/input/input";
import { useDebounceCallback } from "usehooks-ts";

const SEARCH_DEBOUNCE_MS = 300;

type ContentListingSearchBoxProps = Readonly<{
  placeholder?: string;
  className?: string;
  /** Accessible name override — the default names the stories lists. */
  label?: string;
}>;

export const ContentListingSearchBox = ({
  placeholder,
  className,
  label,
}: ContentListingSearchBoxProps) => {
  const { t } = useT("content-listing");
  const { query, refine } = useSearchBox();
  const [value, setValue] = useState(query);
  // The URL mirrors the search (?q=) so reloads, shared links, and
  // back/forward restores reopen the same results.
  // Stable reference: the debounced instance must survive re-renders so a
  // pending keystroke timer is cancellable from submit/clear.
  const refineAndSyncUrl = useCallback(
    (next: string) => {
      refine(next);
      writeSearchQueryParam(next);
    },
    [refine],
  );
  const debouncedRefine = useDebounceCallback(
    refineAndSyncUrl,
    SEARCH_DEBOUNCE_MS,
  );

  // Enter and the search icon skip the debounce and search immediately.
  const submit = () => {
    debouncedRefine.cancel();
    refineAndSyncUrl(value);
  };

  return (
    <form
      role="search"
      className="w-full min-w-0"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <Input
        type="search"
        aria-label={label ?? t("searchLabel")}
        placeholder={placeholder ?? t("searchPlaceholder")}
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          debouncedRefine(event.target.value);
        }}
        onClear={() => {
          debouncedRefine.cancel();
          setValue("");
          refineAndSyncUrl("");
        }}
        onAppendIconClick={submit}
        appendIconLabel={t("searchSubmit")}
        className={className ?? "w-full md:max-w-103"}
      />
    </form>
  );
};
