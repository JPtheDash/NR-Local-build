"use client";

import { ContentListing } from "@/components/ContentListing/ContentListing";
import { FeedLatestPanel } from "@/components/FeedPage/FeedLatestPanel";
import type { FeedTab } from "@/components/FeedPage/feed-tabs";
import { ManageFollowing } from "@/components/ManageFollowing/ManageFollowing";
import { createApiSearchClient } from "@/lib/content-search/api-search-client";
import type { ContentSearchClient } from "@/lib/content-search/types";

type ListTab = "feed" | "saved";

const LIST_TAB_ENDPOINTS: Record<ListTab, string> = {
  feed: "/api/content-list/your-feed",
  saved: "/api/me/saved-articles",
};

export type FeedTabPanelProps = Readonly<{
  tab: FeedTab;
  heading: string;
  /** Injectable for stories/tests; production uses the per-tab adapters. */
  createSearchClient?: () => ContentSearchClient;
}>;

/** Routes a single feed tab to its content. The page gates sign-in upstream. */
export const FeedTabPanel = ({
  tab,
  heading,
  createSearchClient,
}: FeedTabPanelProps) => {
  if (tab === "manage") {
    return <ManageFollowing />;
  }

  if (tab === "latest") {
    return (
      <FeedLatestPanel
        {...(createSearchClient ? { createSearchClient } : {})}
      />
    );
  }

  return (
    <FeedListPanel
      tab={tab}
      heading={heading}
      hideUnsavedArticles={tab === "saved"}
      {...(createSearchClient ? { createSearchClient } : {})}
    />
  );
};

FeedTabPanel.displayName = "FeedTabPanel";

type FeedListPanelProps = Readonly<{
  tab: ListTab;
  heading: string;
  hideUnsavedArticles: boolean;
  createSearchClient?: () => ContentSearchClient;
}>;

const FeedListPanel = ({
  tab,
  heading,
  hideUnsavedArticles,
  createSearchClient,
}: FeedListPanelProps) => (
  <ContentListing
    createSearchClient={
      createSearchClient ??
      (() => createApiSearchClient(LIST_TAB_ENDPOINTS[tab]))
    }
    indexName={tab}
    heading={heading}
    hideUnsavedArticles={hideUnsavedArticles}
  />
);
