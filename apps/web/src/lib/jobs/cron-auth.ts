import { createHash, timingSafeEqual } from "node:crypto";

import type { NextRequest } from "next/server";

function sha256(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

// Both sides are hashed so timingSafeEqual always compares equal-length
// buffers, whatever length the caller-supplied header has.
export function isAuthorizedCronRequest(
  request: NextRequest,
  secret: string,
): boolean {
  const header = request.headers.get("authorization");
  if (header == null) {
    return false;
  }
  return timingSafeEqual(sha256(header), sha256(`Bearer ${secret}`));
}
