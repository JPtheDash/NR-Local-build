import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import type { RelayGuardResult } from "@/lib/cdp/relay-guard";
import { checkRelayDelivery } from "@/lib/cdp/relay-guard";

const requestWithSecret = (secret?: string) =>
  new NextRequest("https://example.com/api/cdp/example", {
    method: "POST",
    headers: secret ? { "x-cdp-secret": secret } : undefined,
  });

// Already asserted `result.ok === false` at each call site; this narrows the
// type without a conditional expect.
const unauthorizedResponse = (result: RelayGuardResult) =>
  (result as Extract<RelayGuardResult, { ok: false }>).response;

describe("checkRelayDelivery", () => {
  it("returns 503 when no secret is configured", () => {
    const result = checkRelayDelivery(
      requestWithSecret("relay-secret"),
      undefined,
      () => true,
    );

    expect(result.ok).toBe(false);
    expect(unauthorizedResponse(result).status).toBe(503);
  });

  it("returns 503 when the downstream system isn't configured", () => {
    const result = checkRelayDelivery(
      requestWithSecret("relay-secret"),
      "relay-secret",
      () => false,
    );

    expect(result.ok).toBe(false);
    expect(unauthorizedResponse(result).status).toBe(503);
  });

  it("returns 401 when the delivered secret doesn't match", () => {
    const result = checkRelayDelivery(
      requestWithSecret("wrong-secret"),
      "relay-secret",
      () => true,
    );

    expect(result.ok).toBe(false);
    expect(unauthorizedResponse(result).status).toBe(401);
  });

  it("returns ok when configured and authorized", () => {
    const result = checkRelayDelivery(
      requestWithSecret("relay-secret"),
      "relay-secret",
      () => true,
    );

    expect(result).toEqual({ ok: true });
  });
});
