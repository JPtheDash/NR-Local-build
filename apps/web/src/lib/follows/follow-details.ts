import { z } from "zod";

import { followEntitySchema } from "@/lib/follows/follow-entity";

export const followDetailsSchema = z.object({
  topics: z.array(followEntitySchema),
  authors: z.array(followEntitySchema),
  tags: z.array(followEntitySchema),
});

export type FollowDetails = z.infer<typeof followDetailsSchema>;

/** Fetches the signed-in user's follows hydrated to display data. */
export async function fetchFollowDetails(
  signal?: AbortSignal,
): Promise<FollowDetails> {
  const response = await fetch("/api/me/follows/details", { signal });
  if (!response.ok) {
    throw new Error(`Follow details failed (${response.status})`);
  }
  return followDetailsSchema.parse(await response.json());
}
