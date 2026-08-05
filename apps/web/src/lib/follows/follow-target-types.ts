// Client-safe module: imported by follow buttons and providers, so it must
// not (transitively) touch Node-only APIs like the outbox mapping does.
export const FOLLOW_TARGET_TYPES = [
  "author",
  "topic",
  "tag",
  "section",
  "article",
] as const;

export type FollowTargetType = (typeof FOLLOW_TARGET_TYPES)[number];
