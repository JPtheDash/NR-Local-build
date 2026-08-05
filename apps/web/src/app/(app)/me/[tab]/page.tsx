import { currentUser } from "@clerk/nextjs/server";
import { notFound, redirect, unstable_rethrow } from "next/navigation";

import { FEED_TABS } from "@/components/FeedPage/feed-tabs";
import { FeedShell } from "@/components/FeedPage/FeedShell";
import { FeedTabPanel } from "@/components/FeedPage/FeedTabPanel";
import type { FollowState } from "@/lib/follows/types";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";
import { getFollowState } from "@/lib/follows/state";
import type { RecommendedFollows } from "@/lib/recombee/recommended-follows";
import { fetchRecommendedFollows } from "@/lib/recombee/recommended-follows";
import { getRecombeeUserId } from "@/lib/recombee/recombee-user-id";
import { getPublishedFeedPageSettings } from "@/sanity/get-feed-page-settings";

import { getFeedPageData } from "../feed-page-data";
import type { Metadata } from "next";

const EMPTY_RECOMMENDATIONS: RecommendedFollows = {
  topics: [],
  authors: [],
  tags: [],
};

// Bounds the wait for the follow-state store (Valkey/Postgres), whose own
// query timeouts are far longer than a page should stall — the feed renders
// with no exclusions rather than holding the recommendation modules.
const FOLLOW_STATE_TIMEOUT_MS = 3000;

const emptyFollowStateAfterTimeout = (): Promise<FollowState> =>
  new Promise((resolve) => {
    setTimeout(() => {
      resolve(EMPTY_FOLLOW_STATE);
    }, FOLLOW_STATE_TIMEOUT_MS);
  });

// Best-effort read for recommendation exclusions — the feed must render even
// if the follow-state store is briefly unavailable.
async function readFollowState(userId: string): Promise<FollowState> {
  try {
    return await Promise.race([
      getFollowState(userId),
      emptyFollowStateAfterTimeout(),
    ]);
  } catch (error) {
    unstable_rethrow(error);
    return EMPTY_FOLLOW_STATE;
  }
}

export function generateStaticParams() {
  return FEED_TABS.map((tab) => ({ tab }));
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublishedFeedPageSettings();
  const seo = settings?.feedPage?.seoMetadata;
  return {
    title: seo?.title ?? "My Feed",
    ...(seo?.description ? { description: seo.description } : {}),
    ...(seo?.noIndex ? { robots: { index: false } } : {}),
  };
}

export default async function MyFeedTabPage({
  params,
}: Readonly<PageProps<"/me/[tab]">>) {
  const { tab } = await params;
  const feedTab = FEED_TABS.find((value) => value === tab);
  if (!feedTab) {
    notFound();
  }

  // The whole feed is personalized, so signed-out visitors sign in first and
  // come back to the tab they asked for.
  const user = await currentUser();
  if (user == null) {
    const queryParams = new URLSearchParams({
      redirect_url: `/me/${feedTab}`,
    });
    redirect(`/sign-in?${queryParams.toString()}`);
  }

  const [{ settings, config }, recombeeUserId] = await Promise.all([
    getFeedPageData(),
    getRecombeeUserId(),
  ]);

  // Not awaited: the shell streams immediately while the recommendation
  // modules suspend behind their own fallbacks on this promise.
  const recommendationsPromise = readFollowState(user.id)
    .then((followState) =>
      fetchRecommendedFollows({
        userId: recombeeUserId,
        settings,
        followState,
      }),
    )
    .catch((error: unknown) => {
      unstable_rethrow(error);
      return EMPTY_RECOMMENDATIONS;
    });

  return (
    <FeedShell
      config={config}
      activeTab={feedTab}
      firstName={user.firstName ?? undefined}
      recommendationsPromise={recommendationsPromise}
    >
      <FeedTabPanel tab={feedTab} heading={config.storiesHeading} />
    </FeedShell>
  );
}
