import type { CmsContentType } from "@nr/recombee/content-types";
import { CONTENT_TYPES } from "@nr/recombee/content-types";
import { z } from "zod";

export type ContentChangedEnvelope = {
  id: string;
  cmsContentType: CmsContentType;
  operation: "upsert" | "delete";
  updatedAt: string;
};

const contentChangedSchema = z.object({
  type: z.literal("track"),
  event: z.literal("Content Changed"),
  properties: z.object({
    id: z.string().min(1),
    cmsContentType: z.enum(CONTENT_TYPES),
    operation: z.enum(["upsert", "delete"]),
    updatedAt: z.string().min(1),
  }),
});

// The legacy article-only event, kept so existing webhook configuration keeps
// working until every source emits "Content Changed" with a cmsContentType.
const articleChangedSchema = z.object({
  type: z.literal("track"),
  event: z.literal("Article Changed"),
  properties: z.object({
    articleId: z.string().min(1),
    operation: z.enum(["upsert", "delete"]),
    updatedAt: z.string().min(1),
  }),
});

export const contentChangedEnvelopeSchema = z.union([
  contentChangedSchema.transform(({ properties }): ContentChangedEnvelope => ({
    ...properties,
  })),
  articleChangedSchema.transform(
    ({
      properties: { articleId, operation, updatedAt },
    }): ContentChangedEnvelope => ({
      id: articleId,
      cmsContentType: "article",
      operation,
      updatedAt,
    }),
  ),
]);
