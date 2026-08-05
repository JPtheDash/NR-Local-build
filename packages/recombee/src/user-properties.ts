import type { RecombeePropertyType } from "./item-properties";

// Source of truth for the Recombee user schema: the sync-user-properties CLI
// (apps/recombee) reconciles the database to these properties. Mirrors
// item-properties.ts.
export const userProperties = {
  email: "string",
  // Sets of immutable Sanity _ids, not editor-mutable labels (renames don't
  // re-sync). followAuthors -> person._id, followTopics -> topic._id,
  // followTags -> tag._id, followSections -> section._id,
  // followArticles -> article._id, followNewsletters -> newsletter._id.
  followAuthors: "set",
  followTopics: "set",
  followTags: "set",
  followSections: "set",
  followArticles: "set",
  followNewsletters: "set",
} as const satisfies Record<string, RecombeePropertyType>;

export type UserPropertyName = keyof typeof userProperties;
