import { z } from "zod";

import { contentHitImageSchema } from "@/lib/content-search/types";
import { FOLLOW_TARGET_TYPES } from "@/lib/follows/follow-target-types";

export const followEntitySchema = z.object({
  targetType: z.enum(FOLLOW_TARGET_TYPES),
  targetId: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1).optional(),
  image: contentHitImageSchema.optional(),
  /** Recombee recommendation id — set when the entity came from a recommendation. */
  recommId: z.string().min(1).optional(),
});

/** A followable thing with just enough display data for pills and cards. */
export type FollowEntity = z.infer<typeof followEntitySchema>;
