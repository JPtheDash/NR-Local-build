"use client";

import Link from "next/link";
import { useT } from "next-i18next/client";

import type { FeedTab } from "@/components/FeedPage/feed-tabs";
import { FEED_TABS } from "@/components/FeedPage/feed-tabs";
import {
  getTabsListClassName,
  getTabsTriggerClassName,
} from "@/components/Tabs/tabs-variants";
import { cn } from "@/lib/cn";

const TAB_LABEL_KEYS: Record<FeedTab, string> = {
  feed: "tabYourFeed",
  latest: "tabTheLatest",
  saved: "tabSavedArticles",
  manage: "tabManageFollowing",
};

type FeedTabNavProps = Readonly<{
  activeTab: FeedTab;
  /** Accessible name for the section navigation. */
  label: string;
}>;

/**
 * The feed's section switcher. These navigate to real routes, so they are links
 * with `aria-current`, not the ARIA tabs pattern (which is for in-page panels).
 */
export const FeedTabNav = ({ activeTab, label }: FeedTabNavProps) => {
  const { t } = useT("me");

  return (
    <nav aria-label={label} className="col-span-12">
      {/* list-none strips list semantics in Safari; the role restores them. */}
      <ul
        role="list"
        className={cn(getTabsListClassName("underline"), "m-0 list-none p-0")}
      >
        {FEED_TABS.map((tab) => {
          const isActive = tab === activeTab;
          return (
            <li key={tab}>
              <Link
                href={`/me/${tab}`}
                aria-current={isActive ? "page" : undefined}
                data-state={isActive ? "active" : "inactive"}
                className={getTabsTriggerClassName("underline")}
              >
                {t(TAB_LABEL_KEYS[tab])}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

FeedTabNav.displayName = "FeedTabNav";
