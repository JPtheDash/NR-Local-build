"use client";

import { useT } from "next-i18next/client";

export type SearchResultsSummaryProps = Readonly<{
  query?: string;
  resultCount: number;
}>;

type SummaryTranslator = (
  key: string,
  options?: Record<string, unknown>,
) => string;

function resolveSummaryLabel(
  t: SummaryTranslator,
  hasQuery: boolean,
  resultCount: number,
): string {
  if (!hasQuery) {
    return t("searchResultsSummaryNoQueryLabel", { count: resultCount });
  }
  if (resultCount === 0) {
    return t("searchResultsSummaryEmptyLabel");
  }
  return t("searchResultsSummaryLabel", { count: resultCount });
}

export const SearchResultsSummary = ({
  query,
  resultCount,
}: SearchResultsSummaryProps) => {
  const { t } = useT("content-listing");
  const hasQuery = query != null && query.trim() !== "";
  const label = resolveSummaryLabel(t, hasQuery, resultCount);

  return (
    <div className="flex items-baseline gap-0.5 whitespace-nowrap">
      <p className="label-sm-regular">{label}</p>
      {hasQuery && (
        <p className="body-xs-regular-italic text-text-button-tertiary-base-default">
          {query}
        </p>
      )}
    </div>
  );
};

SearchResultsSummary.displayName = "SearchResultsSummary";
