import type { Migration } from "@nr/wordpress-to-sanity/core";

import { article } from "@/targets/article";
import { author } from "@/targets/author";
import { magazineIssue } from "@/targets/magazine-issue";
import { magazineSection } from "@/targets/magazine-section";
import { podcastSeries } from "@/targets/podcast-series";
import { section } from "@/targets/section";
import { topic } from "@/targets/topic";

/**
 * Ordered registry of every migration. Array order is the execution order:
 * put dependency targets before targets that reference them.
 */
export const migrations: readonly Migration[] = [
  author,
  topic,
  section,
  magazineSection,
  magazineIssue,
  podcastSeries,
  article,
];
