import type { AppleNewsErrorDetail } from "@/lib/apple-news/api-types";

function formatErrorDetail(detail: AppleNewsErrorDetail): string {
  const segments = [detail.code];
  if (detail.message !== undefined && detail.message !== "") {
    segments.push(`- ${detail.message}`);
  }
  if (Array.isArray(detail.keyPath) && detail.keyPath.length > 0) {
    segments.push(`(keyPath ${detail.keyPath.join("->")})`);
  }
  if (detail.code === "DUPLICATE_ARTICLE_FOUND" && detail.value !== undefined) {
    segments.push(`Original UUID: ${detail.value}`);
  }
  return segments.join(" ");
}

function formatErrorMessage(
  status: number,
  errors: AppleNewsErrorDetail[],
): string {
  if (errors.length === 0) {
    return `Apple News API request failed with status ${status}`;
  }
  return errors.map((detail) => formatErrorDetail(detail)).join("; ");
}

export class AppleNewsApiError extends Error {
  readonly status: number;
  readonly codes: string[];
  readonly errors: AppleNewsErrorDetail[];

  constructor(status: number, errors: AppleNewsErrorDetail[]) {
    super(formatErrorMessage(status, errors));
    this.name = "AppleNewsApiError";
    this.status = status;
    this.codes = errors.map((detail) => detail.code);
    this.errors = errors;
  }
}

function isErrorDetail(value: unknown): value is AppleNewsErrorDetail {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  return "code" in value && typeof value.code === "string";
}

function extractErrorDetails(body: unknown): AppleNewsErrorDetail[] {
  if (typeof body !== "object" || body === null || !("errors" in body)) {
    return [];
  }
  const { errors } = body;
  if (!Array.isArray(errors)) {
    return [];
  }
  return errors.filter((value) => isErrorDetail(value));
}

export function parseAppleNewsError(
  status: number,
  body: unknown,
): AppleNewsApiError {
  return new AppleNewsApiError(status, extractErrorDetails(body));
}

export function isWrongRevision(error: unknown): boolean {
  return (
    error instanceof AppleNewsApiError && error.codes.includes("WRONG_REVISION")
  );
}

export function isNotFoundArticle(error: unknown): boolean {
  return (
    error instanceof AppleNewsApiError &&
    error.errors.some(
      (detail) =>
        detail.code === "NOT_FOUND" &&
        Array.isArray(detail.keyPath) &&
        detail.keyPath.includes("articleId"),
    )
  );
}

export function isDuplicateArticle(error: unknown): boolean {
  return (
    error instanceof AppleNewsApiError &&
    error.codes.includes("DUPLICATE_ARTICLE_FOUND")
  );
}
