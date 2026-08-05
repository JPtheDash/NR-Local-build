"use client";

import type { PropsWithChildren } from "react";
import { Suspense, useState } from "react";
import { useT } from "next-i18next/client";

import type { FeedTab } from "@/components/FeedPage/feed-tabs";
import {
  FeedRecommendedRails,
  FeedRecommendedRailsSkeleton,
} from "@/components/FeedPage/FeedRecommendedRails";
import {
  FeedRecommendedTopics,
  FeedRecommendedTopicsSkeleton,
} from "@/components/FeedPage/FeedRecommendedTopics";
import { FeedTabNav } from "@/components/FeedPage/FeedTabNav";
import type { FeedPageConfig } from "@/components/FeedPage/map-feed-page-config";
import {
  greetingKeyForHour,
  renderFeedTitle,
} from "@/components/FeedPage/render-feed-title";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";
import type { RecommendedFollows } from "@/lib/recombee/recommended-follows";

export type FeedShellProps = Readonly<
  PropsWithChildren<{
    config: FeedPageConfig;
    activeTab: FeedTab;
    firstName?: string;
    /** Streamed from the page so the modules suspend without blocking the shell. */
    recommendationsPromise: Promise<RecommendedFollows>;
  }>
>;

/**
 * The My Feed page frame: greeting, section nav, and the recommendation
 * modules around the active tab's content.
 */
export const FeedShell = ({
  config,
  activeTab,
  firstName,
  recommendationsPromise,
  children,
}: FeedShellProps) => {
  const { t } = useT("me");
  const [greetingKey] = useState(() =>
    greetingKeyForHour(new Date().getHours()),
  );

  const title = renderFeedTitle(config.title, {
    greeting: t(greetingKey),
    firstName: firstName ?? "",
  });

  const showRecommendations = activeTab !== "manage";

  return (
    <>
      <header className="grid-standard gap-y-6 pt-10">
        <div className="col-span-12 flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          {/* The greeting depends on the visitor's local clock, which the
              server cannot know; the client value wins after hydration. */}
          <h1
            suppressHydrationWarning
            className="heading-xl-regular md:display-sm-regular"
          >
            {title}
          </h1>
          {config.subtitle ? (
            <p className="body-lg-regular text-text-base-secondary md:max-w-103">
              {config.subtitle}
            </p>
          ) : null}
        </div>
        <div className="col-span-12">
          <Separator />
        </div>
        <FeedTabNav activeTab={activeTab} label={t("tabsLabel")} />
      </header>
      <div className="grid-standard gap-y-8 py-10 md:py-16">
        <div
          className={cn(
            "flex flex-col gap-8",
            showRecommendations ? "col-span-12 lg:col-span-9" : "col-span-12",
          )}
        >
          {showRecommendations ? (
            <Suspense fallback={<FeedRecommendedTopicsSkeleton />}>
              <FeedRecommendedTopics
                recommendationsPromise={recommendationsPromise}
                heading={config.recommendedTopicsHeading}
                manageFeedHref="/me/manage"
              />
            </Suspense>
          ) : null}
          {children}
        </div>
        {showRecommendations ? (
          <aside className="col-span-12 flex flex-col gap-10 lg:col-span-3">
            <Suspense fallback={<FeedRecommendedRailsSkeleton />}>
              <FeedRecommendedRails
                recommendationsPromise={recommendationsPromise}
                authorsHeading={config.recommendedAuthorsHeading}
                tagsHeading={config.recommendedTagsHeading}
              />
            </Suspense>
          </aside>
        ) : null}
      </div>
    </>
  );
};

FeedShell.displayName = "FeedShell";
