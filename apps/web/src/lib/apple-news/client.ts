import type {
  AppleNewsArticleMetadata,
  AppleNewsArticleResponse,
  AppleNewsChannel,
  AppleNewsChannelResponse,
  AppleNewsSection,
  AppleNewsSectionsResponse,
} from "@/lib/apple-news/api-types";
import { APPLE_NEWS_API_HOST } from "@/lib/apple-news/api-types";
import { parseAppleNewsError } from "@/lib/apple-news/errors";
import { buildMultipartBody, generateBoundary } from "@/lib/apple-news/mime";
import type { MultipartBundle } from "@/lib/apple-news/mime";
import {
  buildAuthorizationHeader,
  formatSigningDate,
} from "@/lib/apple-news/signing";

const BASE_URL = APPLE_NEWS_API_HOST;
const GET_TIMEOUT_MS = 10_000;
const POST_TIMEOUT_MS = 30_000;
const DELETE_TIMEOUT_MS = 10_000;

export type AppleNewsClientConfig = {
  channelId: string;
  keyId: string;
  secret: string;
  fetchImpl?: typeof fetch;
};

export type CreateArticleInput = {
  articleJson: string;
  metadata?: AppleNewsArticleMetadata;
  bundles?: MultipartBundle[];
};

export type UpdateArticleInput = CreateArticleInput & {
  revision: string;
};

export type AppleNewsClient = {
  createArticle(input: CreateArticleInput): Promise<AppleNewsArticleResponse>;
  updateArticle(
    articleId: string,
    input: UpdateArticleInput,
  ): Promise<AppleNewsArticleResponse>;
  getArticle(articleId: string): Promise<AppleNewsArticleResponse>;
  deleteArticle(articleId: string): Promise<void>;
  getChannel(): Promise<AppleNewsChannel>;
  listSections(): Promise<AppleNewsSection[]>;
};

type SignedRequestInput = {
  method: string;
  url: string;
  timeoutMs: number;
  contentType?: string;
  body?: Buffer;
};

async function sendSignedRequest(
  config: AppleNewsClientConfig,
  { method, url, timeoutMs, contentType, body }: SignedRequestInput,
): Promise<Response> {
  const date = formatSigningDate(new Date());
  const authorization = buildAuthorizationHeader({
    keyId: config.keyId,
    secret: config.secret,
    method,
    url,
    date,
    contentType,
    body,
  });
  const headers: Record<string, string> = { Authorization: authorization };
  if (contentType !== undefined) {
    headers["Content-Type"] = contentType;
  }
  const fetchImpl = config.fetchImpl ?? fetch;
  const init: RequestInit = {
    method,
    headers,
    signal: AbortSignal.timeout(timeoutMs),
  };
  if (body !== undefined) {
    init.body = new Uint8Array(body);
  }
  return fetchImpl(url, init);
}

async function throwApiError(response: Response): Promise<never> {
  const body: unknown = await response.json().catch(() => {});
  throw parseAppleNewsError(response.status, body);
}

async function parseJsonAs<T>(response: Response): Promise<T> {
  const json: unknown = await response.json();
  // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- single boundary cast for Apple News response payloads
  return json as T;
}

async function getJson<T>(
  config: AppleNewsClientConfig,
  path: string,
): Promise<T> {
  const response = await sendSignedRequest(config, {
    method: "GET",
    url: `${BASE_URL}${path}`,
    timeoutMs: GET_TIMEOUT_MS,
  });
  if (!response.ok) {
    return throwApiError(response);
  }
  return parseJsonAs<T>(response);
}

async function postArticle(
  config: AppleNewsClientConfig,
  path: string,
  { articleJson, metadata, bundles }: CreateArticleInput,
): Promise<AppleNewsArticleResponse> {
  const boundary = generateBoundary();
  const body = buildMultipartBody({
    boundary,
    metadata,
    articleJson,
    bundles: bundles ?? [],
  });
  const response = await sendSignedRequest(config, {
    method: "POST",
    url: `${BASE_URL}${path}`,
    timeoutMs: POST_TIMEOUT_MS,
    contentType: `multipart/form-data; boundary=${boundary}`,
    body,
  });
  if (!response.ok) {
    return throwApiError(response);
  }
  return parseJsonAs<AppleNewsArticleResponse>(response);
}

async function deleteResource(
  config: AppleNewsClientConfig,
  path: string,
): Promise<void> {
  const response = await sendSignedRequest(config, {
    method: "DELETE",
    url: `${BASE_URL}${path}`,
    timeoutMs: DELETE_TIMEOUT_MS,
  });
  if (!response.ok) {
    return throwApiError(response);
  }
}

export function createAppleNewsClient(
  config: AppleNewsClientConfig,
): AppleNewsClient {
  return {
    createArticle: (input) =>
      postArticle(
        config,
        `/channels/${encodeURIComponent(config.channelId)}/articles`,
        input,
      ),
    updateArticle: (articleId, { articleJson, revision, metadata, bundles }) =>
      postArticle(config, `/articles/${encodeURIComponent(articleId)}`, {
        articleJson,
        bundles,
        metadata: { data: { ...metadata?.data, revision } },
      }),
    getArticle: (articleId) =>
      getJson<AppleNewsArticleResponse>(
        config,
        `/articles/${encodeURIComponent(articleId)}`,
      ),
    deleteArticle: (articleId) =>
      deleteResource(config, `/articles/${encodeURIComponent(articleId)}`),
    getChannel: async () => {
      const response = await getJson<AppleNewsChannelResponse>(
        config,
        `/channels/${encodeURIComponent(config.channelId)}`,
      );
      return response.data;
    },
    listSections: async () => {
      const response = await getJson<AppleNewsSectionsResponse>(
        config,
        `/channels/${encodeURIComponent(config.channelId)}/sections`,
      );
      return response.data;
    },
  };
}
