import type { MigrationExtractOptions } from "#/etl/extract-options";
import {
  isTermExtractOptions,
  withPostTypesFilter,
} from "#/etl/extract-options";
import { getWorkflowTarget } from "#/workflow/targets";

export function resolvePlanExtractOptions(input: {
  target: string;
  postTypes?: readonly string[];
  limit?: number;
}): MigrationExtractOptions {
  const target = getWorkflowTarget(input.target);
  const rawOptions = target.extract();
  const baseOptions = isTermExtractOptions(rawOptions)
    ? rawOptions
    : withPostTypesFilter(rawOptions, input.postTypes);
  const extractLimit = baseOptions.limit;
  const workflowLimit = input.limit;
  const effectiveLimit =
    workflowLimit !== undefined && extractLimit !== undefined
      ? Math.min(workflowLimit, extractLimit)
      : (workflowLimit ?? extractLimit);
  return {
    ...baseOptions,
    ...(effectiveLimit !== undefined ? { limit: effectiveLimit } : {}),
  };
}
