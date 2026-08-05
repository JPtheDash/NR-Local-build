import { heartbeat } from "@temporalio/activity";

import { countWpPostsByType } from "#/db/wp-extract-posts";
import { countWpTermsByTaxonomy } from "#/db/wp-extract-terms";
import { isTermExtractOptions } from "#/etl/extract-options";
import { withMysqlExtractConnection } from "#/etl/mysql-extract-pipeline";
import type {
  PlanChunksInput,
  PlanChunksResult,
} from "#/workflow/activity-contracts";
import { resolvePlanExtractOptions } from "#/workflow/activities/resolve-plan-extract-options";
import { computeChunkCount } from "#/workflow/chunk-plan";

export async function planChunksActivity(
  input: PlanChunksInput,
): Promise<PlanChunksResult> {
  const planOptions = resolvePlanExtractOptions(input);
  return withMysqlExtractConnection(async (pool) => {
    const totalCount = isTermExtractOptions(planOptions)
      ? await countWpTermsByTaxonomy(pool, planOptions)
      : await countWpPostsByType(pool, planOptions);
    const cappedTotal =
      planOptions.limit !== undefined
        ? Math.min(totalCount, planOptions.limit)
        : totalCount;
    const chunkCount = computeChunkCount(cappedTotal, input.batchSize);
    heartbeat({
      phase: "planned",
      target: input.target,
      totalCount: cappedTotal,
      chunkCount,
    });
    return { totalCount: cappedTotal, chunkCount };
  });
}
