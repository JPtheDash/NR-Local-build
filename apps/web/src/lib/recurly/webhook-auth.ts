import { createHash, createHmac, timingSafeEqual } from "node:crypto";

import type { NextRequest } from "next/server";

const SIGNATURE_TOLERANCE_MS = 5 * 60 * 1000;

function sha256(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

function constantTimeEqual(provided: string, expected: string): boolean {
  return timingSafeEqual(sha256(provided), sha256(expected));
}

function parseBasicAuthCredentials(decoded: string): {
  username: string;
  password: string;
} {
  const colonIndex = decoded.indexOf(":");
  if (colonIndex === -1) {
    return { username: decoded, password: "" };
  }

  return {
    username: decoded.slice(0, colonIndex),
    password: decoded.slice(colonIndex + 1),
  };
}

function verifyBasicAuth(authorization: string, webhookKey: string): boolean {
  if (!authorization.startsWith("Basic ")) {
    return false;
  }

  const decoded = Buffer.from(authorization.slice(6), "base64").toString(
    "utf8",
  );
  const { username, password } = parseBasicAuthCredentials(decoded);

  return (
    constantTimeEqual(password, webhookKey) ||
    constantTimeEqual(username, webhookKey)
  );
}

function verifySignatureHeader(
  signatureHeader: string,
  webhookKey: string,
  rawBody: string,
): boolean {
  const parts = signatureHeader.split(",");
  if (parts.length < 2) {
    return false;
  }

  const timestamp = parts[0];
  const signatures = parts.slice(1);
  const timestampMs = Number.parseInt(timestamp, 10);
  if (!Number.isFinite(timestampMs)) {
    return false;
  }

  const ageMs = Math.abs(Date.now() - timestampMs);
  if (ageMs > SIGNATURE_TOLERANCE_MS) {
    return false;
  }

  const message = `${timestamp}.${rawBody}`;
  const expected = createHmac("sha256", webhookKey)
    .update(message)
    .digest("hex");

  return signatures.some((signature) => constantTimeEqual(signature, expected));
}

export function verifyRecurlyWebhook(
  request: NextRequest,
  webhookKey: string,
  rawBody: string,
): boolean {
  const authorization = request.headers.get("authorization");
  if (authorization != null && verifyBasicAuth(authorization, webhookKey)) {
    return true;
  }

  const signatureHeader = request.headers.get("recurly-signature");
  if (
    signatureHeader != null &&
    verifySignatureHeader(signatureHeader, webhookKey, rawBody)
  ) {
    return true;
  }

  return false;
}
