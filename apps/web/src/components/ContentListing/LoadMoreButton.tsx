"use client";

import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";

type LoadMoreButtonProps = Readonly<{
  isLoading: boolean;
  onLoadMore: () => void;
}>;

/**
 * Manual fallback for the auto-loading list. While a page is in flight
 * (auto-triggered or clicked) it disables and shows a loading label, so a
 * fast scroller sees that more rows are already on the way.
 */
export const LoadMoreButton = ({
  isLoading,
  onLoadMore,
}: LoadMoreButtonProps) => {
  const { t } = useT("content-listing");

  return (
    <Button
      variant="primary"
      size="md"
      disabled={isLoading}
      aria-busy={isLoading}
      onClick={onLoadMore}
    >
      {t(isLoading ? "loading" : "loadMore")}
    </Button>
  );
};
