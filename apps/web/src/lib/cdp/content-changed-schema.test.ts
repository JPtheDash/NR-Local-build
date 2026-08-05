import { describe, expect, it } from "vitest";

import { contentChangedEnvelopeSchema } from "@/lib/cdp/content-changed-schema";

describe("contentChangedEnvelopeSchema", () => {
  it("normalizes a modern Content Changed envelope", () => {
    const result = contentChangedEnvelopeSchema.safeParse({
      type: "track",
      event: "Content Changed",
      properties: {
        id: "person-1",
        cmsContentType: "person",
        operation: "upsert",
        updatedAt: "2026-06-12T18:00:00.000Z",
      },
    });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({
      id: "person-1",
      cmsContentType: "person",
      operation: "upsert",
      updatedAt: "2026-06-12T18:00:00.000Z",
    });
  });

  it("normalizes a legacy Article Changed envelope to cmsContentType article", () => {
    const result = contentChangedEnvelopeSchema.safeParse({
      type: "track",
      event: "Article Changed",
      properties: {
        articleId: "article-1",
        operation: "delete",
        updatedAt: "2026-06-12T18:00:00.000Z",
      },
    });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({
      id: "article-1",
      cmsContentType: "article",
      operation: "delete",
      updatedAt: "2026-06-12T18:00:00.000Z",
    });
  });

  it("rejects an envelope with neither known event name", () => {
    const result = contentChangedEnvelopeSchema.safeParse({
      type: "track",
      event: "Something Else",
      properties: {
        articleId: "article-1",
        operation: "upsert",
        updatedAt: "2026-06-12T18:00:00.000Z",
      },
    });

    expect(result.success).toBe(false);
  });

  it("rejects a Content Changed envelope with an unknown cmsContentType", () => {
    const result = contentChangedEnvelopeSchema.safeParse({
      type: "track",
      event: "Content Changed",
      properties: {
        id: "thing-1",
        cmsContentType: "not-a-real-type",
        operation: "upsert",
        updatedAt: "2026-06-12T18:00:00.000Z",
      },
    });

    expect(result.success).toBe(false);
  });
});
