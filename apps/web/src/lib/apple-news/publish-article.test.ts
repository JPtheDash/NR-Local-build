import { describe, expect, it, vi } from "vitest";

import type {
  AppleNewsArticleQueryResult,
  AppleNewsExportQueryResult,
  AppleNewsSettingsQueryResult,
} from "@/lib/apple-news/article-query";
import type {
  AppleNewsClient,
  CreateArticleInput,
} from "@/lib/apple-news/client";
import { AppleNewsApiError } from "@/lib/apple-news/errors";
import { publishArticleToAppleNews } from "@/lib/apple-news/publish-article";
import type {
  SanityPatchOperations,
  SanityReadClient,
  SanityWriteClient,
} from "@/lib/apple-news/sanity-server-client";

const article = (
  overrides: Partial<NonNullable<AppleNewsArticleQueryResult>> = {},
): NonNullable<AppleNewsArticleQueryResult> => ({
  _id: "article-1",
  _createdAt: "2026-01-01T00:00:00Z",
  _updatedAt: "2026-06-01T00:00:00Z",
  title: "Budget Deal Reached",
  slug: "budget-deal-reached",
  summaryDek: "Lawmakers agree on spending.",
  publicationDate: "2026-05-01T12:00:00Z",
  heroImage: null,
  byline: { customByline: null, authors: [{ name: "Jane Smith" }] },
  bodyCopy: [
    {
      _type: "block",
      style: "normal",
      children: [{ _type: "span", text: "Hello world." }],
    },
  ],
  topics: [],
  section: null,
  appleNews: null,
  ...overrides,
});

const readClientFor = (
  result: AppleNewsExportQueryResult,
  themeByName: Record<string, unknown> | null = null,
): SanityReadClient => ({
  fetch: <T>(query: string) =>
    Promise.resolve(
      (query.includes("appleNewsTheme") ? themeByName : result) as T,
    ),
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

const appleResponse = (overrides: Record<string, unknown> = {}) => ({
  data: {
    id: "apple-article-1",
    revision: "rev-1",
    shareUrl: "https://apple.news/abc",
    createdAt: "2026-06-02T00:00:00Z",
    modifiedAt: "2026-06-02T00:00:00Z",
    ...overrides,
  },
});

const appleClientStub = () => {
  const createArticle = vi
    .fn<AppleNewsClient["createArticle"]>()
    .mockResolvedValue(appleResponse());
  const updateArticle = vi
    .fn<AppleNewsClient["updateArticle"]>()
    .mockResolvedValue(appleResponse({ revision: "rev-3" }));
  const getArticle = vi
    .fn<AppleNewsClient["getArticle"]>()
    .mockResolvedValue(appleResponse({ revision: "rev-2" }));
  const deleteArticle = vi.fn<AppleNewsClient["deleteArticle"]>(() =>
    Promise.resolve(),
  );
  const client: AppleNewsClient = {
    createArticle,
    updateArticle,
    getArticle,
    deleteArticle,
    getChannel: vi.fn(),
    listSections: vi.fn(),
  };
  return { client, createArticle, updateArticle, getArticle, deleteArticle };
};

const settings: AppleNewsSettingsQueryResult = { automationRules: [] };

const notFoundError = () =>
  new AppleNewsApiError(404, [{ code: "NOT_FOUND", keyPath: ["articleId"] }]);

describe("publishArticleToAppleNews", () => {
  it("returns NOT_PUBLISHED when the published document is missing", async () => {
    const apple = appleClientStub();
    const { client: writeClient } = writeClientStub();

    const result = await publishArticleToAppleNews("article-1", {
      appleNews: apple.client,
      readClient: readClientFor({ article: null, settings }),
      writeClient,
    });

    expect(result).toEqual({
      ok: false,
      code: "NOT_PUBLISHED",
      message: "Publish the article in Sanity first.",
    });
    expect(apple.createArticle).not.toHaveBeenCalled();
  });

  it("creates a new Apple News article and writes state back to both documents", async () => {
    const apple = appleClientStub();
    const { client: writeClient, calls } = writeClientStub();

    const result = await publishArticleToAppleNews("drafts.article-1", {
      appleNews: apple.client,
      readClient: readClientFor({ article: article(), settings }),
      writeClient,
    });

    expect(result).toEqual({
      ok: true,
      state: {
        articleId: "apple-article-1",
        revision: "rev-1",
        shareUrl: "https://apple.news/abc",
        createdAt: "2026-06-02T00:00:00Z",
        modifiedAt: "2026-06-02T00:00:00Z",
      },
    });
    expect(apple.createArticle).toHaveBeenCalledTimes(1);
    expect(apple.getArticle).not.toHaveBeenCalled();
    expect(calls).toHaveLength(2);
    expect(calls[0]?.id).toBe("article-1");
    expect(calls[1]?.id).toBe("drafts.article-1");
    expect(calls[0]?.operations.set).toMatchObject({
      "appleNews.articleId": "apple-article-1",
      "appleNews.revision": "rev-1",
      "appleNews.shareUrl": "https://apple.news/abc",
      "appleNews.createdAt": "2026-06-02T00:00:00Z",
      "appleNews.modifiedAt": "2026-06-02T00:00:00Z",
    });
    expect(calls[0]?.operations.set?.["appleNews.checksum"]).toEqual(
      expect.any(String),
    );
    expect(calls[0]?.operations.unset).toEqual(["appleNews.deletedAt"]);
  });

  it("sends manual sections sorted in the metadata part", async () => {
    const apple = appleClientStub();
    const { client: writeClient } = writeClientStub();

    await publishArticleToAppleNews("article-1", {
      appleNews: apple.client,
      readClient: readClientFor({
        article: article({
          appleNews: {
            useAutomationSections: false,
            sections: [
              "https://news-api.apple.com/sections/zzz",
              "https://news-api.apple.com/sections/aaa",
            ],
          },
        }),
        settings,
      }),
      writeClient,
    });

    const input = apple.createArticle.mock.calls[0]?.[0] as
      CreateArticleInput | undefined;
    expect(input?.metadata?.data.links).toEqual({
      sections: [
        "https://news-api.apple.com/sections/aaa",
        "https://news-api.apple.com/sections/zzz",
      ],
    });
  });

  it("keeps resolved sections when custom metadata uses a colliding key", async () => {
    const apple = appleClientStub();
    const { client: writeClient } = writeClientStub();

    await publishArticleToAppleNews("article-1", {
      appleNews: apple.client,
      readClient: readClientFor({
        article: article({
          appleNews: {
            useAutomationSections: false,
            sections: ["https://news-api.apple.com/sections/aaa"],
            customMetadata: [
              { key: "links", type: "string", value: "editor-typed" },
            ],
          },
        }),
        settings,
      }),
      writeClient,
    });

    const input = apple.createArticle.mock.calls[0]?.[0] as
      CreateArticleInput | undefined;
    expect(input?.metadata?.data.links).toEqual({
      sections: ["https://news-api.apple.com/sections/aaa"],
    });
  });

  it("updates an existing article with a freshly fetched revision", async () => {
    const apple = appleClientStub();
    const { client: writeClient, calls } = writeClientStub();

    const result = await publishArticleToAppleNews("article-1", {
      appleNews: apple.client,
      readClient: readClientFor({
        article: article({
          appleNews: { articleId: "apple-article-1", checksum: "stale" },
        }),
        settings,
      }),
      writeClient,
    });

    expect(apple.getArticle).toHaveBeenCalledWith("apple-article-1");
    expect(apple.updateArticle).toHaveBeenCalledWith(
      "apple-article-1",
      expect.objectContaining({ revision: "rev-2" }),
    );
    expect(apple.createArticle).not.toHaveBeenCalled();
    expect(result.ok).toBe(true);
    expect(calls[0]?.operations.set?.["appleNews.revision"]).toBe("rev-3");
  });

  it("skips publishing when the stored checksum matches the export", async () => {
    const firstApple = appleClientStub();
    const { client: writeClient, calls } = writeClientStub();
    const firstRun = await publishArticleToAppleNews("article-1", {
      appleNews: firstApple.client,
      readClient: readClientFor({ article: article(), settings }),
      writeClient,
    });
    if (!firstRun.ok) {
      throw new Error("expected first publish to succeed");
    }
    const checksum = calls[0]?.operations.set?.["appleNews.checksum"];
    if (typeof checksum !== "string") {
      throw new TypeError("expected a checksum write-back");
    }

    const secondApple = appleClientStub();
    const result = await publishArticleToAppleNews("article-1", {
      appleNews: secondApple.client,
      readClient: readClientFor({
        article: article({
          appleNews: {
            articleId: "apple-article-1",
            revision: "rev-1",
            shareUrl: "https://apple.news/abc",
            createdAt: "2026-06-02T00:00:00Z",
            modifiedAt: "2026-06-02T00:00:00Z",
            checksum,
          },
        }),
        settings,
      }),
      writeClient,
    });

    expect(result).toEqual({
      ok: true,
      skipped: "in_sync",
      state: {
        articleId: "apple-article-1",
        revision: "rev-1",
        shareUrl: "https://apple.news/abc",
        createdAt: "2026-06-02T00:00:00Z",
        modifiedAt: "2026-06-02T00:00:00Z",
      },
    });
    expect(secondApple.createArticle).not.toHaveBeenCalled();
    expect(secondApple.updateArticle).not.toHaveBeenCalled();
  });

  it("recreates the article when Apple reports it as not found", async () => {
    const apple = appleClientStub();
    apple.getArticle.mockRejectedValue(notFoundError());
    const { client: writeClient, calls } = writeClientStub();

    const result = await publishArticleToAppleNews("article-1", {
      appleNews: apple.client,
      readClient: readClientFor({
        article: article({
          appleNews: { articleId: "gone-article", checksum: "stale" },
        }),
        settings,
      }),
      writeClient,
    });

    expect(result.ok).toBe(true);
    expect(apple.createArticle).toHaveBeenCalledTimes(1);
    expect(calls[0]?.operations.unset).toEqual([
      "appleNews.articleId",
      "appleNews.revision",
      "appleNews.shareUrl",
      "appleNews.createdAt",
      "appleNews.modifiedAt",
      "appleNews.checksum",
    ]);
    expect(calls.at(-1)?.operations.set?.["appleNews.articleId"]).toBe(
      "apple-article-1",
    );
  });

  it("returns REVISION_CONFLICT when Apple rejects the revision", async () => {
    const apple = appleClientStub();
    apple.updateArticle.mockRejectedValue(
      new AppleNewsApiError(409, [{ code: "WRONG_REVISION" }]),
    );
    const { client: writeClient, calls } = writeClientStub();

    const result = await publishArticleToAppleNews("article-1", {
      appleNews: apple.client,
      readClient: readClientFor({
        article: article({
          appleNews: { articleId: "apple-article-1", checksum: "stale" },
        }),
        settings,
      }),
      writeClient,
    });

    expect(result).toEqual({
      ok: false,
      code: "REVISION_CONFLICT",
      message:
        "The Apple News article changed since the last sync. Try publishing again.",
    });
    expect(apple.createArticle).not.toHaveBeenCalled();
    expect(calls).toHaveLength(0);
  });

  it("returns PUBLISH_FAILED for other Apple API errors", async () => {
    const apple = appleClientStub();
    apple.createArticle.mockRejectedValue(
      new AppleNewsApiError(400, [{ code: "INVALID_DOCUMENT" }]),
    );
    const { client: writeClient } = writeClientStub();

    const result = await publishArticleToAppleNews("article-1", {
      appleNews: apple.client,
      readClient: readClientFor({ article: article(), settings }),
      writeClient,
    });

    expect(result).toMatchObject({ ok: false, code: "PUBLISH_FAILED" });
  });

  it("downloads bundle assets when remote images are disabled", async () => {
    const apple = appleClientStub();
    const { client: writeClient } = writeClientStub();
    const fetchImpl = vi.fn<typeof fetch>(() =>
      Promise.resolve(new Response(new Uint8Array([1, 2, 3]), { status: 200 })),
    );

    const result = await publishArticleToAppleNews("article-1", {
      appleNews: apple.client,
      readClient: readClientFor({
        article: article({
          heroImage: {
            url: "https://cdn.sanity.io/images/p/d/hero.jpg",
            alt: "Hero",
            caption: null,
          },
        }),
        settings: { automationRules: [], useRemoteImages: false },
      }),
      writeClient,
      fetchImpl,
    });

    expect(result.ok).toBe(true);
    const [bundleUrl, bundleInit] = fetchImpl.mock.calls[0] ?? [];
    expect(bundleUrl).toBe("https://cdn.sanity.io/images/p/d/hero.jpg");
    expect(bundleInit?.signal).toBeInstanceOf(AbortSignal);
    const createInput = apple.createArticle.mock.calls[0]?.[0] as
      CreateArticleInput | undefined;
    expect(createInput?.bundles).toHaveLength(1);
    expect(createInput?.bundles?.[0]?.data).toBeInstanceOf(Buffer);
  });
});
