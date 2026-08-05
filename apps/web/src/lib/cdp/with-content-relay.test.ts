import { NextRequest, NextResponse } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockBustCachedContent = vi.hoisted(() => vi.fn());
const mockEnv = vi.hoisted(() => {
  const env: Record<string, string | undefined> = {
    CDP_CONTENT_RELAY_SECRET: "relay-secret",
  };
  return { env };
});

vi.mock("@/env", () => mockEnv);
vi.mock("@/lib/cdp/cached-content", () => ({
  bustCachedContent: mockBustCachedContent,
}));

import { withContentRelay } from "@/lib/cdp/with-content-relay";

const validHeaders = { "x-cdp-secret": "relay-secret" };

const upsertBody = {
  type: "track",
  event: "Content Changed",
  properties: {
    id: "article-1",
    cmsContentType: "article",
    operation: "upsert",
    updatedAt: "2026-06-12T18:00:00.000Z",
  },
};

const deleteBody = {
  ...upsertBody,
  properties: { ...upsertBody.properties, operation: "delete" },
};

const request = (
  body: unknown,
  headers: Record<string, string> = validHeaders,
) =>
  new NextRequest("https://example.com/api/cdp/example", {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });

const onError = () => NextResponse.json({ message: "error" }, { status: 500 });

beforeEach(() => {
  mockBustCachedContent.mockClear();
  mockEnv.env.CDP_CONTENT_RELAY_SECRET = "relay-secret";
});

describe("withContentRelay", () => {
  it("short-circuits with 503 and never calls resolve/handle when not configured", async () => {
    const resolve = vi.fn();
    const handle = vi.fn();
    const POST = withContentRelay(
      { isConfigured: () => false, resolve, onError },
      handle,
    );

    const response = await POST(request(upsertBody));

    expect(response.status).toBe(503);
    expect(resolve).not.toHaveBeenCalled();
    expect(handle).not.toHaveBeenCalled();
  });

  it("short-circuits with 401 on a bad secret and never calls resolve/handle", async () => {
    const resolve = vi.fn();
    const handle = vi.fn();
    const POST = withContentRelay(
      { isConfigured: () => true, resolve, onError },
      handle,
    );

    const response = await POST(
      request(upsertBody, { "x-cdp-secret": "wrong" }),
    );

    expect(response.status).toBe(401);
    expect(resolve).not.toHaveBeenCalled();
    expect(handle).not.toHaveBeenCalled();
  });

  it("returns 400 for an unparseable body without calling resolve", async () => {
    const resolve = vi.fn();
    const handle = vi.fn();
    const POST = withContentRelay(
      { isConfigured: () => true, resolve, onError },
      handle,
    );

    const response = await POST(request({ type: "track", event: "Nope" }));

    expect(response.status).toBe(400);
    expect(resolve).not.toHaveBeenCalled();
  });

  it("ignores a draft id without calling resolve", async () => {
    const resolve = vi.fn();
    const handle = vi.fn();
    const POST = withContentRelay(
      { isConfigured: () => true, resolve, onError },
      handle,
    );

    const response = await POST(
      request({
        ...upsertBody,
        properties: { ...upsertBody.properties, id: "drafts.article-1" },
      }),
    );

    expect(await response.json()).toEqual({ message: "Ignored" });
    expect(resolve).not.toHaveBeenCalled();
  });

  it("ignores a content type excluded by the contentTypes filter without calling resolve", async () => {
    const resolve = vi.fn();
    const handle = vi.fn();
    const POST = withContentRelay(
      { isConfigured: () => true, contentTypes: ["person"], resolve, onError },
      handle,
    );

    const response = await POST(request(upsertBody));

    expect(await response.json()).toEqual({ message: "Ignored" });
    expect(resolve).not.toHaveBeenCalled();
  });

  it("busts the cache and skips resolve on delete", async () => {
    const resolve = vi.fn();
    const handle = vi
      .fn()
      .mockResolvedValue(NextResponse.json({ message: "Deleted" }));
    const POST = withContentRelay(
      { isConfigured: () => true, resolve, onError },
      handle,
    );

    const response = await POST(request(deleteBody));

    expect(mockBustCachedContent).toHaveBeenCalledWith("article-1");
    expect(resolve).not.toHaveBeenCalled();
    expect(handle).toHaveBeenCalledWith({
      operation: "delete",
      id: "article-1",
      cmsContentType: "article",
    });
    expect(await response.json()).toEqual({ message: "Deleted" });
  });

  it("resolves the doc and passes it to handle on upsert", async () => {
    const doc = { title: "Test" };
    const resolve = vi.fn().mockResolvedValue(doc);
    const handle = vi
      .fn()
      .mockResolvedValue(NextResponse.json({ message: "Synced" }));
    const POST = withContentRelay(
      { isConfigured: () => true, resolve, onError },
      handle,
    );

    await POST(request(upsertBody));

    expect(resolve).toHaveBeenCalledWith(
      "article-1",
      "article",
      "2026-06-12T18:00:00.000Z",
    );
    expect(handle).toHaveBeenCalledWith({
      operation: "upsert",
      id: "article-1",
      cmsContentType: "article",
      doc,
    });
  });

  it("routes a thrown resolve error to onError", async () => {
    const resolve = vi.fn().mockRejectedValue(new Error("boom"));
    const handle = vi.fn();
    const handleError = vi.fn().mockReturnValue(onError());
    const POST = withContentRelay(
      { isConfigured: () => true, resolve, onError: handleError },
      handle,
    );

    const response = await POST(request(upsertBody));

    expect(response.status).toBe(500);
    expect(handle).not.toHaveBeenCalled();
    expect(handleError).toHaveBeenCalledWith(new Error("boom"), {
      id: "article-1",
      cmsContentType: "article",
      operation: "upsert",
    });
  });

  it("routes a thrown handle error to onError", async () => {
    const resolve = vi.fn().mockResolvedValue({ title: "Test" });
    const handle = vi.fn().mockRejectedValue(new Error("boom"));
    const POST = withContentRelay(
      { isConfigured: () => true, resolve, onError },
      handle,
    );

    const response = await POST(request(upsertBody));

    expect(response.status).toBe(500);
  });
});
