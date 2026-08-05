import { z } from "zod";

import type { FollowState } from "@/lib/follows/types";

/**
 * Boundary validation for FollowState wherever it crosses a trust edge: the
 * Valkey cache (transient, never truth) and the mutation-response JSON the
 * client hooks consume.
 */
export const followStateSchema: z.ZodType<FollowState> = z.object({
  authors: z.array(z.string()),
  topics: z.array(z.string()),
  tags: z.array(z.string()),
  sections: z.array(z.string()),
  articles: z.array(z.string()),
  newsletters: z.record(z.string(), z.boolean()),
});
