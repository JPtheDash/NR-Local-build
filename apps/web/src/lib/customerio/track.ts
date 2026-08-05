import { createHmac, timingSafeEqual } from "node:crypto";

import { env } from "@/env";
import type { DeviceTokenPlatform } from "@/lib/push/device-tokens";

const TRACK_API_BASE_URL = "https://track.customer.io/api/v1";
// A hung Customer.io request must not pin the drain's claim transaction; the
// per-call timeout is also what keeps a worst-case subject sync inside the
// drain's 15s deadline buffer.
const REQUEST_TIMEOUT_MS = 5000;
const SIGNATURE_TOLERANCE_MS = 5 * 60 * 1000;

export function isCustomerioTrackConfigured(): boolean {
  return env.CUSTOMERIO_SITE_ID != null && env.CUSTOMERIO_TRACK_API_KEY != null;
}

// Carries the HTTP status so the caller can decide retry policy per operation
// (a 400 is fatal for an add; a 404 means a delete or merge target is already
// gone; a 429/401/5xx is retryable).
export class CustomerioTrackError extends Error {
  constructor(
    method: string,
    path: string,
    readonly status: number,
  ) {
    super(`Customer.io ${method} ${path} failed with status ${status}.`);
    this.name = "CustomerioTrackError";
  }
}

// Basic auth header for the Track API (site_id:track_api_key, base64). Throws
// when unconfigured so callers surface a clear error rather than a 401 — the
// isCustomerioTrackConfigured() gate should have short-circuited first.
function trackAuthorization(): string {
  const siteId = env.CUSTOMERIO_SITE_ID;
  const apiKey = env.CUSTOMERIO_TRACK_API_KEY;
  if (siteId == null || apiKey == null) {
    throw new Error("Customer.io Track API is not configured.");
  }
  return Buffer.from(`${siteId}:${apiKey}`).toString("base64");
}

async function trackRequest(
  method: "PUT" | "DELETE" | "POST",
  path: string,
  body?: unknown,
): Promise<void> {
  const response = await fetch(`${TRACK_API_BASE_URL}${path}`, {
    method,
    headers: {
      Authorization: `Basic ${trackAuthorization()}`,
      "Content-Type": "application/json",
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new CustomerioTrackError(method, path, response.status);
  }
}

/**
 * Upserts attributes on the person keyed by email — the workspace identifier.
 * The Clerk id is only ever pushed as an attribute, never as the identifier.
 */
export async function putCustomer(
  email: string,
  attributes: Record<string, unknown>,
): Promise<void> {
  await trackRequest(
    "PUT",
    `/customers/${encodeURIComponent(email)}`,
    attributes,
  );
}

export type CustomerioDevice = {
  token: string;
  platform: DeviceTokenPlatform;
  lastUsed?: number;
};

/** Track API "add_device": upserts the device on the email-keyed person. */
export async function putDevice(
  email: string,
  device: CustomerioDevice,
): Promise<void> {
  await trackRequest("PUT", `/customers/${encodeURIComponent(email)}/devices`, {
    // The Classic Track API names the token field "id", not "token".
    device: {
      id: device.token,
      platform: device.platform,
      ...(device.lastUsed == null ? {} : { last_used: device.lastUsed }),
    },
  });
}

/** Track API "delete_device": removes the device from the email-keyed person. */
export async function deleteDevice(
  email: string,
  token: string,
): Promise<void> {
  await trackRequest(
    "DELETE",
    `/customers/${encodeURIComponent(email)}/devices/${encodeURIComponent(token)}`,
  );
}

/**
 * Track API "merge_customers": folds the secondary person (attributes,
 * delivery history, segment membership, devices) into the primary and then
 * deletes the secondary. Both identified by email — the workspace identifier.
 * The merge itself completes asynchronously on Customer.io's side.
 */
export async function mergeCustomers(
  primaryEmail: string,
  secondaryEmail: string,
): Promise<void> {
  await trackRequest("POST", "/merge_customers", {
    primary: { email: primaryEmail },
    secondary: { email: secondaryEmail },
  });
}

function sha256Hmac(secret: string, message: string): Buffer {
  return createHmac("sha256", secret).update(message).digest();
}

/**
 * Verifies a Customer.io reporting-webhook signature:
 * v0=HMAC-SHA256(secret, "v0:{timestamp}:{rawBody}") with a bounded
 * timestamp to stop replays.
 */
export function verifyCustomerioWebhook(options: {
  rawBody: string;
  timestampHeader: string | null;
  signatureHeader: string | null;
  secret: string;
  nowMs?: number;
}): boolean {
  const { rawBody, timestampHeader, signatureHeader, secret } = options;
  if (timestampHeader == null || signatureHeader == null) {
    return false;
  }

  const timestampSeconds = Number.parseInt(timestampHeader, 10);
  if (!Number.isFinite(timestampSeconds)) {
    return false;
  }
  const nowMs = options.nowMs ?? Date.now();
  if (Math.abs(nowMs - timestampSeconds * 1000) > SIGNATURE_TOLERANCE_MS) {
    return false;
  }

  const expected = sha256Hmac(secret, `v0:${timestampHeader}:${rawBody}`);
  const providedHex = signatureHeader.replace(/^v0=/, "");
  if (!/^[0-9a-f]+$/i.test(providedHex)) {
    return false;
  }
  const provided = Buffer.from(providedHex, "hex");
  return (
    provided.length === expected.length && timingSafeEqual(provided, expected)
  );
}
