import { createHash, timingSafeEqual } from "node:crypto";

import type { NextRequest } from "next/server";

// Both inputs are hashed first so the comparison is constant-time even when
// the provided value has a different length.
const sha256 = (value: string) => createHash("sha256").update(value).digest();

export function isAuthorizedCdpDelivery(
  request: NextRequest,
  secret: string,
): boolean {
  const provided = request.headers.get("x-cdp-secret");
  if (!provided) {
    return false;
  }
  return timingSafeEqual(sha256(provided), sha256(secret));
}
