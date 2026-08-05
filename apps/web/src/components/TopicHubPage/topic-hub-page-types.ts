import type { TOPIC_HUB_QUERY_RESULT } from "@nr/sanity/types";

export type TopicHubPage = NonNullable<TOPIC_HUB_QUERY_RESULT["topic"]>;

export type TopicHubEntry = Omit<
  TopicHubPage,
  | "parent"
  | "l2Topics"
  | "featuredStories"
  | "newsletterPackage"
  | "topicIds"
  | "presentation"
  | "newsletter"
>;

export type TopicHubStory = TOPIC_HUB_QUERY_RESULT["latestStories"][number];

export type TopicHubTrendingFlag = TOPIC_HUB_QUERY_RESULT["trendingFlag"];
