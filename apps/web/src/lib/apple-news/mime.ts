import { randomBytes } from "node:crypto";

import type { AppleNewsArticleMetadata } from "@/lib/apple-news/api-types";

const CRLF = "\r\n";

export type MultipartBundle = {
  name: string;
  filename: string;
  data: Buffer;
};

export type MultipartBodyInput = {
  boundary: string;
  metadata?: AppleNewsArticleMetadata;
  articleJson: string;
  bundles: MultipartBundle[];
};

export function generateBoundary(): string {
  return randomBytes(16).toString("hex");
}

function sanitizePartName(name: string): string {
  return name.toLowerCase().replaceAll(/[^a-z0-9_-]/g, "");
}

function basename(filename: string): string {
  return filename.split("/").at(-1) ?? filename;
}

const CRLF_BUFFER = Buffer.from(CRLF, "utf8");

type PartInput = {
  boundary: string;
  contentType: string;
  disposition: string;
  content: Buffer;
};

// Returns the part's buffers uncopied so the body needs only one final concat.
function partBuffers({
  boundary,
  contentType,
  disposition,
  content,
}: PartInput): Buffer[] {
  return [
    Buffer.from(
      `--${boundary}${CRLF}Content-Type: ${contentType}${CRLF}Content-Disposition: ${disposition}${CRLF}${CRLF}`,
      "utf8",
    ),
    content,
    CRLF_BUFFER,
  ];
}

export function buildMultipartBody({
  boundary,
  metadata,
  articleJson,
  bundles,
}: MultipartBodyInput): Buffer {
  const parts: Buffer[] = [];

  if (metadata !== undefined && Object.keys(metadata.data).length > 0) {
    parts.push(
      ...partBuffers({
        boundary,
        contentType: "application/json",
        disposition: "form-data; name=metadata",
        content: Buffer.from(JSON.stringify(metadata), "utf8"),
      }),
    );
  }

  const articleBytes = Buffer.from(articleJson, "utf8");
  parts.push(
    ...partBuffers({
      boundary,
      contentType: "application/json",
      disposition: `form-data; name=my_article; filename=article.json; size=${articleBytes.byteLength}`,
      content: articleBytes,
    }),
  );

  for (const bundle of bundles) {
    parts.push(
      ...partBuffers({
        boundary,
        contentType: "application/octet-stream",
        disposition: `form-data; name=${sanitizePartName(bundle.name)}; filename=${basename(bundle.filename)}; size=${bundle.data.byteLength}`,
        content: bundle.data,
      }),
    );
  }

  parts.push(Buffer.from(`--${boundary}--`, "utf8"));
  return Buffer.concat(parts);
}
