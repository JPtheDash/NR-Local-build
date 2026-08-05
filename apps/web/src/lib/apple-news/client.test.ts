import { createHmac } from "node:crypto";

import { describe, expect, it } from "vitest";

import { createAppleNewsClient } from "@/lib/apple-news/client";
import {
  AppleNewsApiError,
  isDuplicateArticle,
  isNotFoundArticle,
  isWrongRevision,
} from "@/lib/apple-news/errors";

const SECRET = Buffer.from("apple-news-shared-secret-bytes").toString("base64");

const ARTICLE_RESPONSE = {
  data: {
    id: "article-uuid-1",
    revision: "AAAAAAAAAAAAAAAAAAAAAQ==",
    createdAt: "2026-07-01T14:00:00Z",
    modifiedAt: "2026-07-01T14:05:00Z",
    shareUrl: "https://apple.news/Aabc",
    state: "PROCESSING",
  },
};

type RecordedCall = {
  url: string;
  init: RequestInit;
};

function createFetchStub(response: Response): {
  fetchImpl: typeof fetch;
  calls: RecordedCall[];
} {
  const calls: RecordedCall[] = [];
  const fetchImpl: typeof fetch = (input, init) => {
    if (typeof input !== "string") {
      throw new TypeError("expected a string url");
    }
    calls.push({ url: input, init: init ?? {} });
    return Promise.resolve(response);
  };
  return { fetchImpl, calls };
}

function jsonResponse(status: number, body: unknown): Response {
  return Response.json(body, { status });
}

async function captureError(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
    return new Error("expected the promise to reject");
  } catch (error) {
    return error;
  }
}

function createClient(response: Response): {
  client: ReturnType<typeof createAppleNewsClient>;
  calls: RecordedCall[];
} {
  const { fetchImpl, calls } = createFetchStub(response);
  const client = createAppleNewsClient({
    channelId: "chan-1",
    keyId: "key-1",
    secret: SECRET,
    fetchImpl,
  });
  return { client, calls };
}

function callBodyBytes(call: RecordedCall): Buffer {
  return Buffer.from(call.init.body as Uint8Array);
}

function callHeader(call: RecordedCall, name: string): string | null {
  return new Headers(call.init.headers).get(name);
}

describe("createArticle", () => {
  it("posts a signed multipart body to the channel articles endpoint", async () => {
    const { client, calls } = createClient(jsonResponse(201, ARTICLE_RESPONSE));

    const result = await client.createArticle({
      articleJson: '{"title":"Hello"}',
      metadata: { data: { isPreview: true } },
      bundles: [
        {
          name: "hero.jpg",
          filename: "hero.jpg",
          data: Buffer.from([0xff, 0xd8]),
        },
      ],
    });

    expect(result).toEqual(ARTICLE_RESPONSE);
    expect(calls).toHaveLength(1);

    const call = calls[0];
    expect(call.url).toBe(
      "https://news-api.apple.com/channels/chan-1/articles",
    );
    expect(call.init.method).toBe("POST");
    expect(call.init.signal).toBeInstanceOf(AbortSignal);

    const contentType = callHeader(call, "content-type") ?? "";
    expect(contentType).toMatch(
      /^multipart\/form-data; boundary=[0-9a-f]{32}$/,
    );

    const boundary = contentType.slice("multipart/form-data; boundary=".length);
    const bodyBytes = callBodyBytes(call);
    expect(bodyBytes.toString("utf8").startsWith(`--${boundary}\r\n`)).toBe(
      true,
    );

    const authorization = callHeader(call, "authorization") ?? "";
    const dateMatch = /date=([^;]+)$/.exec(authorization);
    const date = dateMatch?.[1] ?? "";
    const expectedSignature = createHmac(
      "sha256",
      Buffer.from(SECRET, "base64"),
    )
      .update(
        Buffer.concat([
          Buffer.from(`POST${call.url}${date}${contentType}`, "utf8"),
          bodyBytes,
        ]),
      )
      .digest("base64");
    expect(authorization).toBe(
      `HHMAC; key=key-1; signature=${expectedSignature}; date=${date}`,
    );
  });

  it("throws a parsed AppleNewsApiError for DUPLICATE_ARTICLE_FOUND", async () => {
    const { client } = createClient(
      jsonResponse(409, {
        errors: [
          {
            code: "DUPLICATE_ARTICLE_FOUND",
            message: "An article with this metadata already exists.",
            value: "original-uuid-9",
          },
        ],
      }),
    );

    const error = await captureError(
      client.createArticle({ articleJson: "{}" }),
    );

    if (!(error instanceof AppleNewsApiError)) {
      throw new TypeError("expected AppleNewsApiError");
    }
    expect(error.status).toBe(409);
    expect(error.codes).toEqual(["DUPLICATE_ARTICLE_FOUND"]);
    expect(error.message).toBe(
      "DUPLICATE_ARTICLE_FOUND - An article with this metadata already exists. Original UUID: original-uuid-9",
    );
    expect(isDuplicateArticle(error)).toBe(true);
    expect(isWrongRevision(error)).toBe(false);
  });
});

describe("updateArticle", () => {
  it("posts to the article endpoint and forces the revision into metadata", async () => {
    const { client, calls } = createClient(jsonResponse(200, ARTICLE_RESPONSE));

    await client.updateArticle("article-uuid-1", {
      articleJson: '{"title":"Updated"}',
      revision: "rev-2",
      metadata: { data: { isHidden: true } },
    });

    const call = calls[0];
    expect(call.url).toBe("https://news-api.apple.com/articles/article-uuid-1");
    expect(call.init.method).toBe("POST");

    const bodyText = callBodyBytes(call).toString("utf8");
    expect(bodyText).toContain("name=metadata");
    expect(bodyText).toContain('"revision":"rev-2"');
    expect(bodyText).toContain('"isHidden":true');
  });

  it("includes a metadata part with the revision even without caller metadata", async () => {
    const { client, calls } = createClient(jsonResponse(200, ARTICLE_RESPONSE));

    await client.updateArticle("article-uuid-1", {
      articleJson: "{}",
      revision: "rev-3",
    });

    const call = calls[0];
    const bodyText = callBodyBytes(call).toString("utf8");
    expect(bodyText).toContain("name=metadata");
    expect(bodyText).toContain('{"data":{"revision":"rev-3"}}');
  });

  it("throws a WRONG_REVISION error the helper can identify", async () => {
    const { client } = createClient(
      jsonResponse(409, {
        errors: [{ code: "WRONG_REVISION", status: "CONFLICT" }],
      }),
    );

    const error = await captureError(
      client.updateArticle("article-uuid-1", {
        articleJson: "{}",
        revision: "old",
      }),
    );

    if (!(error instanceof AppleNewsApiError)) {
      throw new TypeError("expected AppleNewsApiError");
    }
    expect(error.status).toBe(409);
    expect(isWrongRevision(error)).toBe(true);
    expect(isNotFoundArticle(error)).toBe(false);
    expect(isDuplicateArticle(error)).toBe(false);
  });
});

describe("getArticle", () => {
  it("sends a signed GET without content type or body", async () => {
    const { client, calls } = createClient(jsonResponse(200, ARTICLE_RESPONSE));

    const result = await client.getArticle("article-uuid-1");

    expect(result).toEqual(ARTICLE_RESPONSE);
    const call = calls[0];
    expect(call.url).toBe("https://news-api.apple.com/articles/article-uuid-1");
    expect(call.init.method).toBe("GET");
    expect(call.init.body).toBeUndefined();
    expect(callHeader(call, "content-type")).toBeNull();
    expect(call.init.signal).toBeInstanceOf(AbortSignal);

    const authorization = callHeader(call, "authorization") ?? "";
    const dateMatch = /date=([^;]+)$/.exec(authorization);
    const date = dateMatch?.[1] ?? "";
    const expectedSignature = createHmac(
      "sha256",
      Buffer.from(SECRET, "base64"),
    )
      .update(Buffer.from(`GET${call.url}${date}`, "utf8"))
      .digest("base64");
    expect(authorization).toBe(
      `HHMAC; key=key-1; signature=${expectedSignature}; date=${date}`,
    );
  });

  it("throws a NOT_FOUND articleId error the helper can identify", async () => {
    const { client } = createClient(
      jsonResponse(404, {
        errors: [{ code: "NOT_FOUND", keyPath: ["articleId"] }],
      }),
    );

    const error = await captureError(client.getArticle("missing-article"));

    if (!(error instanceof AppleNewsApiError)) {
      throw new TypeError("expected AppleNewsApiError");
    }
    expect(error.status).toBe(404);
    expect(error.message).toBe("NOT_FOUND (keyPath articleId)");
    expect(isNotFoundArticle(error)).toBe(true);
    expect(isWrongRevision(error)).toBe(false);
  });
});

describe("deleteArticle", () => {
  it("resolves void on a 204 response", async () => {
    const { client, calls } = createClient(new Response(null, { status: 204 }));

    await expect(
      client.deleteArticle("article-uuid-1"),
    ).resolves.toBeUndefined();

    const call = calls[0];
    expect(call.url).toBe("https://news-api.apple.com/articles/article-uuid-1");
    expect(call.init.method).toBe("DELETE");
    expect(call.init.body).toBeUndefined();
  });

  it("throws an AppleNewsApiError with the status when the body is not json", async () => {
    const { client } = createClient(new Response("gone", { status: 410 }));

    const error = await captureError(client.deleteArticle("article-uuid-1"));

    if (!(error instanceof AppleNewsApiError)) {
      throw new TypeError("expected AppleNewsApiError");
    }
    expect(error.status).toBe(410);
    expect(error.codes).toEqual([]);
    expect(error.message).toBe("Apple News API request failed with status 410");
  });
});

describe("getChannel", () => {
  it("fetches the channel and unwraps the data envelope", async () => {
    const channel = {
      id: "chan-1",
      name: "Test Channel",
      links: { self: "https://news-api.apple.com/channels/chan-1" },
    };
    const { client, calls } = createClient(
      jsonResponse(200, { data: channel }),
    );

    const result = await client.getChannel();

    expect(result).toEqual(channel);
    const call = calls[0];
    expect(call.url).toBe("https://news-api.apple.com/channels/chan-1");
    expect(call.init.method).toBe("GET");
  });
});

describe("listSections", () => {
  it("fetches the channel sections and unwraps the data envelope", async () => {
    const sections = [
      {
        id: "sec-1",
        name: "Main",
        isDefault: true,
        links: { self: "https://news-api.apple.com/sections/sec-1" },
      },
    ];
    const { client, calls } = createClient(
      jsonResponse(200, { data: sections }),
    );

    const result = await client.listSections();

    expect(result).toEqual(sections);
    const call = calls[0];
    expect(call.url).toBe(
      "https://news-api.apple.com/channels/chan-1/sections",
    );
    expect(call.init.method).toBe("GET");
  });
});
