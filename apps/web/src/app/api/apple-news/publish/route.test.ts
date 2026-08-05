import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";

const mockRequireStudioUser = vi.hoisted(() => vi.fn());
const mockIsConfigured = vi.hoisted(() => vi.fn());
const mockPublish = vi.hoisted(() => vi.fn());

vi.mock("@/lib/apple-news/studio-user-auth", () => ({
  requireStudioUser: mockRequireStudioUser,
}));
vi.mock("@/lib/apple-news/config", () => ({
  isAppleNewsConfigured: mockIsConfigured,
}));
vi.mock("@/lib/apple-news/publish-article", () => ({
  publishArticleToAppleNews: mockPublish,
}));

import { POST } from "@/app/api/apple-news/publish/route";

const request = (body?: unknown) =>
  new NextRequest("https://app/api/apple-news/publish", {
    method: "POST",
    body: body === undefined ? undefined : JSON.stringify(body),
  });

afterEach(() => {
  vi.clearAllMocks();
});

describe("POST /api/apple-news/publish", () => {
  it("publishes and returns the new state", async () => {
    mockRequireStudioUser.mockResolvedValue({ id: "user-1" });
    mockIsConfigured.mockReturnValue(true);
    const state = {
      articleId: "apple-1",
      revision: "rev-1",
      shareUrl: "https://apple.news/abc",
      createdAt: "2026-06-02T00:00:00Z",
      modifiedAt: "2026-06-02T00:00:00Z",
    };
    mockPublish.mockResolvedValue({ ok: true, state });

    const response = await POST(request({ documentId: "drafts.article-1" }));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, state });
    expect(mockPublish).toHaveBeenCalledWith("drafts.article-1");
  });

  it("rejects requests without a valid studio user", async () => {
    mockRequireStudioUser.mockResolvedValue(undefined);

    const response = await POST(request({ documentId: "article-1" }));

    expect(response.status).toBe(401);
    const payload = (await response.json()) as { error: { code: string } };
    expect(payload.error.code).toBe("UNAUTHORIZED");
    expect(mockPublish).not.toHaveBeenCalled();
  });

  it("returns 503 NOT_CONFIGURED when Apple News env vars are missing", async () => {
    mockRequireStudioUser.mockResolvedValue({ id: "user-1" });
    mockIsConfigured.mockReturnValue(false);

    const response = await POST(request({ documentId: "article-1" }));

    expect(response.status).toBe(503);
    const payload = (await response.json()) as { error: { code: string } };
    expect(payload.error.code).toBe("NOT_CONFIGURED");
    expect(mockPublish).not.toHaveBeenCalled();
  });

  it("returns 400 when the body has no documentId", async () => {
    mockRequireStudioUser.mockResolvedValue({ id: "user-1" });
    mockIsConfigured.mockReturnValue(true);

    const response = await POST(request({}));

    expect(response.status).toBe(400);
    const payload = (await response.json()) as { error: { code: string } };
    expect(payload.error.code).toBe("VALIDATION_ERROR");
  });

  it("maps workflow errors onto the contract error shape", async () => {
    mockRequireStudioUser.mockResolvedValue({ id: "user-1" });
    mockIsConfigured.mockReturnValue(true);
    mockPublish.mockResolvedValue({
      ok: false,
      code: "REVISION_CONFLICT",
      message: "Try publishing again.",
    });

    const response = await POST(request({ documentId: "article-1" }));

    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({
      error: { code: "REVISION_CONFLICT", message: "Try publishing again." },
    });
  });
});
