"use client";

import { Fragment, useEffect } from "react";
import type { ReactNode } from "react";
import { useInfiniteHits, useInstantSearch } from "react-instantsearch";
import { useT } from "next-i18next/client";

import { AuthorHubListCard } from "@/components/AuthorHubPage/AuthorHubListCard";
import { ContentListingSkeleton } from "@/components/ContentListing/ContentListingSkeleton";
import { LoadMoreButton } from "@/components/ContentListing/LoadMoreButton";
import type { AuthorHit } from "@/lib/content-search/types";

const INLINE_SLOT_AFTER_INDEX = 5;

type AuthorHubResultsProps = Readonly<{
  /** Rendered inside the list after the sixth row — the mobile ad slot. */
  inlineSlot?: ReactNode;
}>;

export const AuthorHubResults = ({ inlineSlot }: AuthorHubResultsProps) => {
  const { t } = useT("author-hub");
  const { items, isLastPage, showMore } = useInfiniteHits<AuthorHit>();
  // catchError registers the 'error' listener InstantSearch needs to report a
  // failed search as `status`; without it the emitter rethrows and the whole
  // list unmounts instead of showing the error copy below.
  const { status, indexUiState } = useInstantSearch({ catchError: true });
  const isLoading = status === "loading" || status === "stalled";

  // A bounded candidate scan can finish without finding an eligible author
  // while still returning a cursor. Follow that cursor automatically so the
  // visitor never sees a false empty state or a Load More button that adds no
  // visible rows.
  useEffect(() => {
    if (!isLastPage && status === "idle" && items.length === 0) {
      showMore();
    }
  }, [isLastPage, items.length, showMore, status]);

  if (status === "error") {
    return (
      <p className="body-sm-regular text-text-base-secondary">
        {t("listError")}
      </p>
    );
  }

  if (items.length === 0) {
    if (isLoading || !isLastPage) {
      return <ContentListingSkeleton />;
    }
    return (
      <p className="body-sm-regular text-text-base-secondary">
        {indexUiState.query ? t("emptySearch") : t("emptyList")}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* list-none strips list semantics in Safari; the role restores them. */}
      <ul role="list" className="flex list-none flex-col gap-4 p-0">
        {items.map((item, index) => (
          <Fragment key={item.objectID}>
            <li>
              <AuthorHubListCard
                authorId={item.objectID}
                name={item.name}
                href={item.href}
                firstName={item.firstName}
                lastName={item.lastName}
                shortBio={item.shortBio}
                image={item.image}
              />
            </li>
            {inlineSlot && index === INLINE_SLOT_AFTER_INDEX ? (
              <li>{inlineSlot}</li>
            ) : null}
          </Fragment>
        ))}
      </ul>
      {!isLastPage && (
        <div>
          <LoadMoreButton isLoading={isLoading} onLoadMore={showMore} />
        </div>
      )}
    </div>
  );
};

AuthorHubResults.displayName = "AuthorHubResults";
