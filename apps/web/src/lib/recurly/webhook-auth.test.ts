/* eslint-disable sonarjs/hardcoded-secret-signatures -- test fixture only */
import { createHmac } from "node:crypto";

import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { verifyRecurlyWebhook } from "@/lib/recurly/webhook-auth";

const WEBHOOK_KEY = "test-webhook-key";

function buildBasicAuth(username: string, password: string): string {
  const credentials = `${username}:${password}`;
  return `Basic ${Buffer.from(credentials).toString("base64")}`;
}

function buildSignatureHeader(rawBody: string, timestamp = Date.now()): string {
  const signature = createHmac("sha256", WEBHOOK_KEY)
    .update(`${timestamp}.${rawBody}`)
    .digest("hex");
  return `${timestamp},${signature}`;
}

function deliver(
  rawBody: string,
  headers: Record<string, string> = {},
): boolean {
  return verifyRecurlyWebhook(
    new NextRequest("https://example.com/api/webhooks/recurly", {
      method: "POST",
      headers,
      body: rawBody,
    }),
    WEBHOOK_KEY,
    rawBody,
  );
}

describe("verifyRecurlyWebhook", () => {
  it("accepts valid basic auth using the password", () => {
    expect(
      deliver('{"event_type":"created"}', {
        authorization: buildBasicAuth("recurly", WEBHOOK_KEY),
      }),
    ).toBe(true);
  });

  it("accepts valid recurly-signature headers", () => {
    const rawBody = '{"object_type":"subscription","event_type":"created"}';
    expect(
      deliver(rawBody, {
        "recurly-signature": buildSignatureHeader(rawBody),
      }),
    ).toBe(true);
  });

  it("rejects invalid credentials", () => {
    expect(
      deliver('{"event_type":"created"}', {
        authorization: buildBasicAuth("recurly", "wrong-key"),
      }),
    ).toBe(false);
  });
});
