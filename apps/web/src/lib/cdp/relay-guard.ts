import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { isAuthorizedCdpDelivery } from "@/lib/cdp/relay-auth";

export type RelayGuardResult =
  { ok: true } | { ok: false; response: NextResponse };

export function checkRelayDelivery(
  request: NextRequest,
  secret: string | undefined,
  isConfigured: () => boolean,
): RelayGuardResult {
  if (!secret || !isConfigured()) {
    return {
      ok: false,
      response: NextResponse.json(
        { message: "Relay not configured" },
        { status: 503 },
      ),
    };
  }

  if (!isAuthorizedCdpDelivery(request, secret)) {
    return {
      ok: false,
      response: NextResponse.json(
        { message: "Invalid secret" },
        { status: 401 },
      ),
    };
  }

  return { ok: true };
}
