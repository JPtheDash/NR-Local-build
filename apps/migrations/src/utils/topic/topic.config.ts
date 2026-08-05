import type { Topic } from "@nr/sanity/types";

export const TOPIC_TARGET_CONFIG = {
  documentNamespace: "national-review.topic",
} as const;

// NDJSON import shape: generated schema type minus server-managed fields.
export type TopicImportDocument = Omit<
  Topic,
  "_createdAt" | "_updatedAt" | "_rev"
>;
