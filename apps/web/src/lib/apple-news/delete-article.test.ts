import { describe, expect, it, vi } from "vitest";

import type { AppleNewsStoredIdQueryResult } from "@/lib/apple-news/article-query";
import type { AppleNewsClient } from "@/lib/apple-news/client";
import { deleteAppleNewsArticle } from "@/lib/apple-news/delete-article";
import { AppleNewsApiError } from "@/lib/apple-news/errors";
import type {
  SanityPatchOperations,
  SanityReadClient,
  SanityWriteClient,
} from "@/lib/apple-news/sanity-server-client";

const readClientFor = (
  stored: AppleNewsStoredIdQueryResult,
): SanityReadClient => ({
  fetch: <T>() => Promise.resolve(stored as T),
});

type PatchCall = { id: string; operations: SanityPatchOperations };

const writeClientStub = (): {
  client: SanityWriteClient;
  calls: PatchCall[];
} => {
  const calls: PatchCall[] = [];
  const client: SanityWriteClient = {
    patch: (id, operations) => ({
      commit: () => {
        calls.push({ id, operations });
        return Promise.resolve({});
      },
    }),
  };
  return { client, calls };
};

const appleClientStub = () => {
  const deleteArticle = vi.fn<AppleNewsClient["deleteArticle"]>(() =>
    Promise.resolve(),
  );
  const client: AppleNewsClient = {
    createArticle: vi.fn(),
    updateArticle: vi.fn(),
    getArticle: vi.fn(),
    deleteArticle,
    getChannel: vi.fn(),
    listSections: vi.fn(),
  };
  return { client, deleteArticle };
};

const NOW = new Date("2026-07-01T10:00:00.000Z");

describe("deleteAppleNewsArticle", () => {
  it("returns NOT_ON_APPLE_NEWS when no article id is stored", async () => {
    const apple = appleClientStub();
    const { client: writeClient, calls } = writeClientStub();

    const result = await deleteAppleNewsArticle("article-1", {
      appleNews: apple.client,
      readClient: readClientFor({ published: null, draft: null }),
      writeClient,
    });

    expect(result).toEqual({
      ok: false,
      code: "NOT_ON_APPLE_NEWS",
      message: "This article has not been published to Apple News.",
    });
    expect(apple.deleteArticle).not.toHaveBeenCalled();
    expect(calls).toHaveLength(0);
  });

  it("deletes the article and clears state on published and draft documents", async () => {
    const apple = appleClientStub();
    const { client: writeClient, calls } = writeClientStub();

    const result = await deleteAppleNewsArticle("drafts.article-1", {
      appleNews: apple.client,
      readClient: readClientFor({ published: "apple-article-1", draft: null }),
      writeClient,
      now: () => NOW,
    });

    expect(result).toEqual({ ok: true });
    expect(apple.deleteArticle).toHaveBeenCalledWith("apple-article-1");
    expect(calls).toHaveLength(2);
    expect(calls[0]?.id).toBe("article-1");
    expect(calls[1]?.id).toBe("drafts.article-1");
    expect(calls[0]?.operations).toEqual({
      unset: [
        "appleNews.articleId",
        "appleNews.revision",
        "appleNews.shareUrl",
        "appleNews.createdAt",
        "appleNews.modifiedAt",
        "appleNews.checksum",
      ],
      set: { "appleNews.deletedAt": "2026-07-01T10:00:00.000Z" },
    });
  });

  it("treats an Apple NOT_FOUND response as success", async () => {
    const apple = appleClientStub();
    apple.deleteArticle.mockRejectedValue(
      new AppleNewsApiError(404, [
        { code: "NOT_FOUND", keyPath: ["articleId"] },
      ]),
    );
    const { client: writeClient, calls } = writeClientStub();

    const result = await deleteAppleNewsArticle("article-1", {
      appleNews: apple.client,
      readClient: readClientFor({ published: "apple-article-1", draft: null }),
      writeClient,
      now: () => NOW,
    });

    expect(result).toEqual({ ok: true });
    expect(calls).toHaveLength(2);
  });

  it("falls back to the draft's stored article id", async () => {
    const apple = appleClientStub();
    const { client: writeClient } = writeClientStub();

    const result = await deleteAppleNewsArticle("article-1", {
      appleNews: apple.client,
      readClient: readClientFor({ published: null, draft: "draft-only-id" }),
      writeClient,
      now: () => NOW,
    });

    expect(result).toEqual({ ok: true });
    expect(apple.deleteArticle).toHaveBeenCalledWith("draft-only-id");
  });

  it("falls back to the caller-provided article id when the document is gone", async () => {
    const apple = appleClientStub();
    const { client: writeClient } = writeClientStub();

    const result = await deleteAppleNewsArticle("article-1", {
      appleNews: apple.client,
      readClient: readClientFor({ published: null, draft: null }),
      writeClient,
      storedArticleId: "apple-article-9",
      now: () => NOW,
    });

    expect(result).toEqual({ ok: true });
    expect(apple.deleteArticle).toHaveBeenCalledWith("apple-article-9");
  });

  it("returns DELETE_FAILED on other Apple errors and leaves state intact", async () => {
    const apple = appleClientStub();
    apple.deleteArticle.mockRejectedValue(
      new AppleNewsApiError(403, [{ code: "FORBIDDEN" }]),
    );
    const { client: writeClient, calls } = writeClientStub();

    const result = await deleteAppleNewsArticle("article-1", {
      appleNews: apple.client,
      readClient: readClientFor({ published: "apple-article-1", draft: null }),
      writeClient,
    });

    expect(result).toMatchObject({ ok: false, code: "DELETE_FAILED" });
    expect(calls).toHaveLength(0);
  });
});
