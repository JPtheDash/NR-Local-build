import type { Pool } from "mysql2/promise";

import {
  createEmptyExtractKeysetCursor,
  type WpExtractKeysetCursor,
} from "#/db/wp-extract-post-order";
import {
  planNextWpPostChunkBoundary,
  type FetchWpPostsByTypeOptions,
} from "#/db/wp-extract-posts";
import {
  createEmptyTermExtractKeysetCursor,
  planNextWpTermChunkBoundary,
  type FetchWpTermsByTaxonomyOptions,
  type WpTermExtractKeysetCursor,
} from "#/db/wp-extract-terms";
import { isTermExtractOptions } from "#/etl/extract-options";
import { withMysqlExtractConnection } from "#/etl/mysql-extract-pipeline";
import type {
  ChunkExtractStartCursor,
  PlanChunkBoundaryInput,
  PlanChunkBoundaryResult,
} from "#/workflow/activity-contracts";
import { resolvePlanExtractOptions } from "#/workflow/activities/resolve-plan-extract-options";

function postCursorFrom(
  cursor: ChunkExtractStartCursor | undefined,
): WpExtractKeysetCursor {
  return cursor?.kind === "post"
    ? { lastPostId: cursor.lastPostId, lastOrderValue: cursor.lastOrderValue }
    : createEmptyExtractKeysetCursor();
}

function termCursorFrom(
  cursor: ChunkExtractStartCursor | undefined,
): WpTermExtractKeysetCursor {
  return cursor?.kind === "term"
    ? { lastTermId: cursor.lastTermId }
    : createEmptyTermExtractKeysetCursor();
}

async function planNextTermBoundary(
  pool: Pool,
  planOptions: FetchWpTermsByTaxonomyOptions,
  input: PlanChunkBoundaryInput,
  requested: number,
): Promise<PlanChunkBoundaryResult> {
  const cursor = termCursorFrom(input.cursor);
  const next = await planNextWpTermChunkBoundary(
    pool,
    planOptions,
    cursor,
    requested,
  );
  if (next === undefined) {
    return { itemCount: 0 };
  }
  return {
    boundary: {
      idMin: next.boundary.idMin,
      idMax: next.boundary.idMax,
      startCursor: {
        kind: "term",
        lastTermId: next.boundary.startCursor.lastTermId,
      },
    },
    nextCursor: { kind: "term", lastTermId: next.nextCursor.lastTermId },
    itemCount: next.itemCount,
  };
}

async function planNextPostBoundary(
  pool: Pool,
  planOptions: FetchWpPostsByTypeOptions,
  input: PlanChunkBoundaryInput,
  requested: number,
): Promise<PlanChunkBoundaryResult> {
  const cursor = postCursorFrom(input.cursor);
  const next = await planNextWpPostChunkBoundary(
    pool,
    planOptions,
    cursor,
    requested,
  );
  if (next === undefined) {
    return { itemCount: 0 };
  }
  return {
    boundary: {
      idMin: next.boundary.idMin,
      idMax: next.boundary.idMax,
      startCursor: {
        kind: "post",
        lastPostId: next.boundary.startCursor.lastPostId,
        lastOrderValue: next.boundary.startCursor.lastOrderValue,
      },
    },
    nextCursor: {
      kind: "post",
      lastPostId: next.nextCursor.lastPostId,
      lastOrderValue: next.nextCursor.lastOrderValue,
    },
    itemCount: next.itemCount,
  };
}

// Plans exactly one chunk's boundary per call, resuming from `input.cursor`. The
// migration workflow calls this once per chunk (threading the returned cursor
// into the next call) and launches that chunk's execution immediately rather
// than waiting for every chunk in the migration to be planned up front.
export async function planChunkBoundaryActivity(
  input: PlanChunkBoundaryInput,
): Promise<PlanChunkBoundaryResult> {
  const planOptions = resolvePlanExtractOptions(input);
  const requested = Math.min(
    input.batchSize,
    input.cappedTotal - input.processedCount,
  );
  return withMysqlExtractConnection((pool) =>
    isTermExtractOptions(planOptions)
      ? planNextTermBoundary(pool, planOptions, input, requested)
      : planNextPostBoundary(pool, planOptions, input, requested),
  );
}
