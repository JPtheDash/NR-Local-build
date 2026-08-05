"use client";

import { Fragment, use } from "react";
import type { ReactNode } from "react";
import { useInfiniteHits, useInstantSearch } from "react-instantsearch";
import { useT } from "next-i18next/client";

import { TrackingContext } from "@/components/AnalyticsProvider/tracking-context";
import { ArticleListCard } from "@/components/ArticleListCard/ArticleListCard";
import { ExpandableArticleListCard } from "@/components/ExpandableArticleListCard/ExpandableArticleListCard";
import type { ExpandArticleBodyAction } from "@/components/ExpandableArticleListCard/ExpandableArticleListCard";
import { FollowsContext } from "@/components/FollowsProvider/follows-context";
import { LoadMoreButton } from "@/components/ContentListing/LoadMoreButton";
import { ContentListingSkeleton } from "@/components/ContentListing/ContentListingSkeleton";
import { Separator } from "@/components/ui/separator/separator";
import type { ContentHit } from "@/lib/content-search/types";

/** Content rendered directly after the row at `afterIndex` (zero-based). */
export type ContentListingInlineSlot = Readonly<{
  afterIndex: number;
  content: ReactNode;
}>;

/** "expandable" rows open the full (paywall-gated) article body in place. */
export type ContentListingCardVariant = "default" | "expandable";

type ContentListingResultsProps = Readonly<{
  hideUnsavedArticles?: boolean;
  /** Overrides the "no results for your search" copy; falls back to `emptySearch`. */
  noResultsMessage?: string;
  inlineSlots?: readonly ContentListingInlineSlot[];
  cardVariant?: ContentListingCardVariant;
  /** Required by the "expandable" variant; rows fall back to the default card without it. */
  expandAction?: ExpandArticleBodyAction;
}>;

// Only present when the InstantSearch root has clickAnalytics enabled (the
// Algolia-backed lists: search results and The Latest) — mirrors when the
// native Algolia Insights click call above is itself meaningful, so the
// internal dispatcher doesn't fire for tag hub, saved articles, Your Feed, etc.
function buildResultClickedEvent(
  item: Readonly<{
    objectID: string;
    slug: string;
    __queryID?: string;
    __position: number;
  }>,
  query: string,
) {
  if (item.__queryID == null) {
    return;
  }
  return {
    type: "search_result_clicked" as const,
    properties: {
      query,
      articleId: item.objectID,
      articleSlug: item.slug,
      position: item.__position,
    },
  };
}

export const ContentListingResults = ({
  hideUnsavedArticles = false,
  noResultsMessage,
  inlineSlots,
  cardVariant = "default",
  expandAction,
}: ContentListingResultsProps) => {
  const { t } = useT("content-listing");
  const track = use(TrackingContext);
  const {
    items: loadedItems,
    isLastPage,
    showMore,
    sendEvent,
  } = useInfiniteHits<ContentHit>();
  // catchError registers the 'error' listener InstantSearch needs to report a
  // failed search as `status`; without it the emitter rethrows and the whole
  // list unmounts instead of showing the error copy below.
  const { status, indexUiState } = useInstantSearch({ catchError: true });
  const isLoading = status === "loading" || status === "stalled";

  // `canonical` is null until a client-side follow mutation commits — before
  // then the server-built saved list is already accurate. Reading it (never
  // the streamed promise) avoids suspending inside the InstantSearch tree,
  // which detaches the store subscription (see ContentListing).
  const { canonical } = use(FollowsContext);
  const items =
    hideUnsavedArticles && canonical != null
      ? loadedItems.filter((item) => canonical.articles.includes(item.objectID))
      : loadedItems;

  if (status === "error") {
    return (
      <p className="body-sm-regular text-text-base-secondary">
        {t("listError")}
      </p>
    );
  }

  if (items.length === 0) {
    if (isLoading) {
      return <ContentListingSkeleton />;
    }
    return (
      <p className="body-sm-regular text-text-base-secondary">
        {indexUiState.query
          ? (noResultsMessage ?? t("emptySearch"))
          : t("emptyList")}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* list-none strips list semantics in Safari; the role restores them. */}
      <ul role="list" className="flex list-none flex-col gap-6 p-0">
        {items.map((item, index) => {
          const handleNavigate = () => {
            sendEvent("click", item, "Search Result Clicked");
            const clickedEvent = buildResultClickedEvent(
              item,
              indexUiState.query ?? "",
            );
            if (clickedEvent) {
              track?.(clickedEvent);
            }
          };

          return (
            <Fragment key={item.objectID}>
              {index > 0 && (
                <li aria-hidden="true">
                  <Separator />
                </li>
              )}
              <li>
                {cardVariant === "expandable" &&
                expandAction &&
                item.hasBody ? (
                  <ExpandableArticleListCard
                    articleId={item.objectID}
                    title={item.title}
                    href={item.href}
                    eyebrow={item.accessLevelTitle ?? item.eyebrow}
                    excerpt={item.excerpt ?? item.dek}
                    image={item.image}
                    authors={item.authors}
                    publishedAt={item.publishedAt}
                    expandAction={expandAction}
                    onNavigate={handleNavigate}
                  />
                ) : (
                  <ArticleListCard
                    articleId={item.objectID}
                    title={item.title}
                    href={item.href}
                    eyebrow={item.eyebrow}
                    dek={item.dek}
                    image={item.image}
                    authors={item.authors}
                    publishedAt={item.publishedAt}
                    onNavigate={handleNavigate}
                  />
                )}
              </li>
              {inlineSlots
                ?.filter((slot) => slot.afterIndex === index)
                .map((slot) => (
                  <li key={`slot-${slot.afterIndex}`}>{slot.content}</li>
                ))}
            </Fragment>
          );
        })}
      </ul>
      {!isLastPage && (
        <div>
          <LoadMoreButton isLoading={isLoading} onLoadMore={showMore} />
        </div>
      )}
    </div>
  );
};
