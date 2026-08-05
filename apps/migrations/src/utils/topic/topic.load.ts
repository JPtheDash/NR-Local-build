import { appendFileSync, existsSync, readFileSync } from "node:fs";

import {
  importToSanity,
  type MigrationLoadInput,
  type MigrationLoadResult,
} from "@nr/wordpress-to-sanity/load";

import { topicsWithoutLegacySource } from "@/utils/taxonomy-mapping/taxonomy-mapping";
import { topicDocumentFromRow } from "@/utils/topic/topic.transform";

function existingDocumentIds(transformNdjsonPath: string): Set<string> {
  if (!existsSync(transformNdjsonPath)) {
    return new Set();
  }
  const ids = new Set<string>();
  for (const line of readFileSync(transformNdjsonPath, "utf8").split("\n")) {
    if (line.trim().length === 0) {
      continue;
    }
    const doc = JSON.parse(line) as { _id?: string };
    if (doc._id !== undefined) {
      ids.add(doc._id);
    }
  }
  return ids;
}

// L1 domains and L2 subtopics with no WordPress `category` term at all never
// trigger `transform()` (there's no extracted item to call it with). Append
// them directly to the chunk's NDJSON before import so they flow through the
// same dry-run/apply-aware path as every other document. `loadChunkActivity`
// is retried by Temporal on failure and reuses this same on-disk file across
// attempts, so skip any orphan doc whose `_id` is already present — otherwise
// each retry appends another copy and trips @sanity/import's duplicate-id
// check.
export async function load(
  input: MigrationLoadInput,
): Promise<MigrationLoadResult> {
  const existingIds = existingDocumentIds(input.transformNdjsonPath);
  const orphanDocs = topicsWithoutLegacySource
    .map(topicDocumentFromRow)
    .filter((doc) => !existingIds.has(doc._id));
  if (orphanDocs.length > 0) {
    appendFileSync(
      input.transformNdjsonPath,
      `\n${orphanDocs.map((doc) => JSON.stringify(doc)).join("\n")}\n`,
    );
  }
  return importToSanity(input);
}
