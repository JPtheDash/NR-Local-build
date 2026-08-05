import { isPlainObject } from "./plain-object";

const APPLE_NEWS_API_BASE_PATH = "/api/apple-news";

export type AppleNewsPublishStateFields = {
  articleId: string;
  revision: string;
  shareUrl: string;
  createdAt: string;
  modifiedAt: string;
};

export type AppleNewsPublishResponse = {
  ok: true;
  state: AppleNewsPublishStateFields;
};

export type AppleNewsDeleteResponse = {
  ok: true;
};

export type AppleNewsSection = {
  id: string;
  name: string;
  isDefault: boolean;
  url: string;
};

export type AppleNewsSectionsResponse = {
  sections: AppleNewsSection[];
};

export type AppleNewsArticleStateResponse = {
  publishState: string;
};

export type AppleNewsPreviewBundle = {
  filename: string;
  sourceUrl: string;
};

export type AppleNewsPreviewJsonResponse = {
  document: Record<string, unknown>;
  bundles: AppleNewsPreviewBundle[];
};

export class AppleNewsApiError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(message: string, code: string, status: number) {
    super(message);
    this.name = "AppleNewsApiError";
    this.code = code;
    this.status = status;
  }
}

type AppleNewsApiFetchOptions = {
  method?: "GET" | "POST";
  body?: unknown;
  token?: string;
};

const parseApiError = (
  payload: unknown,
): { code: string; message: string } | undefined => {
  if (!isPlainObject(payload) || !isPlainObject(payload.error)) {
    return undefined;
  }
  const { code, message } = payload.error;
  return {
    code: typeof code === "string" ? code : "UNKNOWN_ERROR",
    message:
      typeof message === "string" ? message : "Apple News API request failed",
  };
};

export const appleNewsApiFetch = async <T>(
  path: string,
  { method = "GET", body, token }: AppleNewsApiFetchOptions = {},
): Promise<T> => {
  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  const response = await fetch(`${APPLE_NEWS_API_BASE_PATH}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const payload: unknown = await response.json().catch(() => {});
  if (!response.ok) {
    const parsed = parseApiError(payload);
    throw new AppleNewsApiError(
      parsed?.message ??
        `Apple News API request failed (${String(response.status)})`,
      parsed?.code ?? "UNKNOWN_ERROR",
      response.status,
    );
  }
  return payload as T;
};
