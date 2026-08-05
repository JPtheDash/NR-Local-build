import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";

const mockParseBody = vi.hoisted(() => vi.fn());
const mockRunAutosync = vi.hoisted(() => vi.fn());

vi.mock("next-sanity/webhook", () => ({
  parseBody: mockParseBody,
}));
vi.mock("@/env", () => ({
  env: { SANITY_REVALIDATE_SECRET: "webhook-secret" },
}));
vi.mock("@/lib/apple-news/autosync", () => ({
  runAppleNewsAutosync: mockRunAutosync,
}));

import { POST } from "@/app/api/apple-news/webhook/route";

const request = () =>
  new NextRequest("https://app/api/apple-news/webhook", { method: "POST" });

const signedBody = (body: unknown) => {
  mockParseBody.mockResolvedValue({ isValidSignature: true, body });
};

afterEach(() => {
  vi.clearAllMocks();
});

describe("POST /api/apple-news/webhook", () => {
  it("maps a create operation from delta::operation() to a publish", async () => {
    signedBody({ _id: "article-1", _type: "article", transition: "create" });
    mockRunAutosync.mockResolvedValue({ published: true });

    const response = await POST(request());

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ published: true });
    expect(mockRunAutosync).toHaveBeenCalledWith({
      documentId: "article-1",
      transition: "publish",
      storedArticleId: undefined,
    });
  });

  it("maps an update operation from delta::operation() to a publish", async () => {
    signedBody({ _id: "article-1", _type: "article", transition: "update" });
    mockRunAutosync.mockResolvedValue({ published: true });

    await POST(request());

    expect(mockRunAutosync).toHaveBeenCalledWith({
      documentId: "article-1",
      transition: "publish",
      storedArticleId: undefined,
    });
  });

  it("forwards a delete with the pre-mutation articleId", async () => {
    signedBody({
      _id: "article-1",
      _type: "article",
      transition: "delete",
      articleId: "apple-9",
    });
    mockRunAutosync.mockResolvedValue({ deleted: true });

    const response = await POST(request());

    expect(await response.json()).toEqual({ deleted: true });
    expect(mockRunAutosync).toHaveBeenCalledWith({
      documentId: "article-1",
      transition: "delete",
      storedArticleId: "apple-9",
    });
  });

  it("defaults a missing transition to publish", async () => {
    signedBody({ _id: "article-1", _type: "article" });
    mockRunAutosync.mockResolvedValue({ published: true });

    await POST(request());

    expect(mockRunAutosync).toHaveBeenCalledWith({
      documentId: "article-1",
      transition: "publish",
      storedArticleId: undefined,
    });
  });

  it("rejects an invalid signature", async () => {
    mockParseBody.mockResolvedValue({ isValidSignature: false, body: null });

    const response = await POST(request());

    expect(response.status).toBe(401);
    expect(mockRunAutosync).not.toHaveBeenCalled();
  });

  it("skips documents that are not articles", async () => {
    signedBody({ _id: "topic-1", _type: "topic", transition: "update" });

    const response = await POST(request());

    expect(await response.json()).toEqual({ skipped: "not_an_article" });
    expect(mockRunAutosync).not.toHaveBeenCalled();
  });

  it("skips payloads with an unknown transition value", async () => {
    signedBody({ _id: "article-1", _type: "article", transition: "appear" });

    const response = await POST(request());

    expect(await response.json()).toEqual({ skipped: "invalid_payload" });
    expect(mockRunAutosync).not.toHaveBeenCalled();
  });
});
