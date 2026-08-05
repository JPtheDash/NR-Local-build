import { cacheLife, cacheTag } from "next/cache";

import type { FEED_PAGE_SETTINGS_QUERY_RESULT } from "@nr/sanity/types";
import { RECENT_ARTICLE_TAXONOMY_QUERY } from "@nr/sanity/queries";

import type { FollowEntity } from "@/lib/follows/follow-entity";
import {
  hydrateAuthorEntities,
  hydrateTagEntities,
  hydrateTopicEntities,
} from "@/lib/follows/hydrate-follow-entities";
import type { FollowState } from "@/lib/follows/types";
import { isRecombeeConfigured } from "@/lib/recombee/client";
import { recommendItemSegmentIds } from "@/lib/recombee/recommend";
import { rankByFrequency } from "@/lib/recombee/rank-by-frequency";
import type { RecombeeScenario } from "@/lib/recombee/scenario";
import {
  getEnabledScenario,
  recommendScenarioItemIds,
} from "@/lib/recombee/scenario";
import { recommendedFollowsCacheTag } from "@/lib/recombee/recommended-follows-cache";
import { sanityFetch } from "@/sanity/live";

export const RECOMMENDED_TOPICS_COUNT = 3;
export const RECOMMENDED_AUTHORS_COUNT = 5;
export const RECOMMENDED_TAGS_COUNT = 3;

// How many recent articles feed the Sanity fallback frequency ranking.
const FALLBACK_ARTICLE_SAMPLE = 200;

// Extra candidates requested from Recombee so already-followed entries can be
// dropped without coming up short.
const CANDIDATE_OVERFETCH = 2;

export type RecommendedFollows = Readonly<{
  topics: FollowEntity[];
  authors: FollowEntity[];
  tags: FollowEntity[];
}>;

type FeedSettings = FEED_PAGE_SETTINGS_QUERY_RESULT;
type RecommendationFlag = NonNullable<FeedSettings>["recommendedTopicsFlag"];

const scenarioFor = (flag: RecommendationFlag): RecombeeScenario | null =>
  isRecombeeConfigured() ? getEnabledScenario(flag) : null;

async function recommendCandidateIds(
  userId: string,
  scenario: RecombeeScenario,
  count: number,
  followedIds: ReadonlySet<string>,
): Promise<{ ids: string[]; recommId: string }> {
  const { ids, recommId } = await recommendScenarioItemIds({
    scenario,
    userId,
    count: count * CANDIDATE_OVERFETCH,
  });
  return {
    ids: ids.filter((id) => !followedIds.has(id)).slice(0, count),
    recommId,
  };
}

const withRecommId = (
  entities: FollowEntity[],
  recommId: string,
): FollowEntity[] => entities.map((entity) => ({ ...entity, recommId }));

type RecentTaxonomy = Readonly<{
  topicIds: string[];
  authorIds: string[];
  tags: { label: string | null; value: string | null }[];
}>;

async function fetchRecentTaxonomy(): Promise<RecentTaxonomy> {
  const { data } = await sanityFetch({
    query: RECENT_ARTICLE_TAXONOMY_QUERY,
    params: { limit: FALLBACK_ARTICLE_SAMPLE },
    perspective: "published",
    stega: false,
  });
  return {
    topicIds: data.flatMap((article) => article.topicIds ?? []),
    authorIds: data.flatMap((article) => article.authorIds ?? []),
    tags: data.flatMap((article) => article.tags ?? []),
  };
}

type ResolveOptions = Readonly<{
  userId: string;
  flag: RecommendationFlag;
  followedIds: ReadonlySet<string>;
  count: number;
  fallbackIds: () => Promise<string[]>;
  hydrate: (ids: readonly string[]) => Promise<FollowEntity[]>;
  label: string;
}>;

async function resolveEntities({
  userId,
  flag,
  followedIds,
  count,
  fallbackIds,
  hydrate,
  label,
}: ResolveOptions): Promise<FollowEntity[]> {
  const scenario = scenarioFor(flag);
  if (scenario != null) {
    try {
      const { ids, recommId } = await recommendCandidateIds(
        userId,
        scenario,
        count,
        followedIds,
      );
      const entities = await hydrate(ids);
      if (entities.length > 0) {
        return withRecommId(entities, recommId);
      }
    } catch (error) {
      // A recommendations-service failure must not take down the module.
      // eslint-disable-next-line no-console
      console.error(
        `Recommended ${label} via Recombee failed; using Sanity fallback.`,
        error,
      );
    }
  }
  return hydrate(await fallbackIds());
}

async function resolveTags(
  userId: string,
  flag: RecommendationFlag,
  followedValues: ReadonlySet<string>,
  fallbackValues: () => Promise<string[]>,
): Promise<FollowEntity[]> {
  // Tag suggestions use the item-segments endpoint family, which the
  // items/search scenario type field does not cover.
  const scenario = scenarioFor(flag);
  if (scenario != null) {
    try {
      const { ids: values, recommId } = await recommendItemSegmentIds({
        userId,
        count: RECOMMENDED_TAGS_COUNT * CANDIDATE_OVERFETCH,
        scenario: scenario.id,
      });
      const fresh = values
        .filter((value) => !followedValues.has(value))
        .slice(0, RECOMMENDED_TAGS_COUNT);
      const entities = await hydrateTagEntities(fresh);
      if (entities.length > 0) {
        return withRecommId(entities, recommId);
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error(
        "Recommended tags via Recombee failed; using Sanity fallback.",
        error,
      );
    }
  }
  return hydrateTagEntities(await fallbackValues());
}

type FetchRecommendedFollowsOptions = Readonly<{
  userId: string;
  settings: FeedSettings;
  followState: FollowState;
}>;

/**
 * The three feed recommendation modules (topics / authors / tags), each its
 * own flag-gated Recombee scenario with a recent-article-frequency Sanity
 * fallback. Cached per user for one hour; `POST /api/me/follows` busts the
 * per-user tag on every follow change so stale suggestions never outlive a
 * preference update.
 */
export async function fetchRecommendedFollows({
  userId,
  settings,
  followState,
}: FetchRecommendedFollowsOptions): Promise<RecommendedFollows> {
  "use cache: remote";
  cacheTag(recommendedFollowsCacheTag(userId));
  cacheLife({ stale: 300, revalidate: 3600, expire: 3600 });

  // One recent-article sample shared by every module's fallback, fetched only
  // if some module actually falls back.
  let taxonomyPromise: Promise<RecentTaxonomy> | null = null;
  const getTaxonomy = () => {
    taxonomyPromise ??= fetchRecentTaxonomy();
    return taxonomyPromise;
  };

  const followedTopics = new Set(followState.topics);
  const followedAuthors = new Set(followState.authors);
  const followedTags = new Set(followState.tags);

  const [topics, authors, tags] = await Promise.all([
    resolveEntities({
      userId,
      flag: settings?.recommendedTopicsFlag ?? null,
      followedIds: followedTopics,
      count: RECOMMENDED_TOPICS_COUNT,
      fallbackIds: async () => {
        const taxonomy = await getTaxonomy();
        return rankByFrequency(
          taxonomy.topicIds,
          followedTopics,
          RECOMMENDED_TOPICS_COUNT,
        );
      },
      hydrate: hydrateTopicEntities,
      label: "topics",
    }),
    resolveEntities({
      userId,
      flag: settings?.recommendedAuthorsFlag ?? null,
      followedIds: followedAuthors,
      count: RECOMMENDED_AUTHORS_COUNT,
      fallbackIds: async () => {
        const taxonomy = await getTaxonomy();
        return rankByFrequency(
          taxonomy.authorIds,
          followedAuthors,
          RECOMMENDED_AUTHORS_COUNT,
        );
      },
      hydrate: hydrateAuthorEntities,
      label: "authors",
    }),
    resolveTags(
      userId,
      settings?.recommendedTagsFlag ?? null,
      followedTags,
      async () => {
        const taxonomy = await getTaxonomy();
        return rankByFrequency(
          taxonomy.tags.flatMap((tag) => (tag.value ? [tag.value] : [])),
          followedTags,
          RECOMMENDED_TAGS_COUNT,
        );
      },
    ),
  ]);

  return { topics, authors, tags };
}
