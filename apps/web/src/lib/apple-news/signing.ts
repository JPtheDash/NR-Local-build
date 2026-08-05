import { createHmac } from "node:crypto";

export type CanonicalRequestInput = {
  method: string;
  url: string;
  date: string;
  contentType?: string;
  body?: Buffer;
};

export type AuthorizationHeaderInput = CanonicalRequestInput & {
  keyId: string;
  secret: string;
};

export function buildCanonicalRequest({
  method,
  url,
  date,
  contentType,
  body,
}: CanonicalRequestInput): Buffer {
  const parts: Buffer[] = [Buffer.from(method + url + date, "utf8")];
  if (contentType !== undefined) {
    parts.push(Buffer.from(contentType, "utf8"));
  }
  if (body !== undefined) {
    parts.push(body);
  }
  return Buffer.concat(parts);
}

export function buildAuthorizationHeader({
  keyId,
  secret,
  method,
  url,
  date,
  contentType,
  body,
}: AuthorizationHeaderInput): string {
  const canonical = buildCanonicalRequest({
    method,
    url,
    date,
    contentType,
    body,
  });
  const signature = createHmac("sha256", Buffer.from(secret, "base64"))
    .update(canonical)
    .digest("base64");
  return `HHMAC; key=${keyId}; signature=${signature}; date=${date}`;
}

export function formatSigningDate(now: Date): string {
  return `${now.toISOString().slice(0, 19)}+00:00`;
}
