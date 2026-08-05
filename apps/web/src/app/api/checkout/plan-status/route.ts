import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import {
  CHECKOUT_SESSION_HEADER,
  verifyCheckoutSession,
} from "@/lib/checkout-session";
import { hasExactLiveSubscription } from "@/lib/checkout/plan-eligibility";

async function resolveAlreadySubscribed(
  userId: string | null,
  sessionToken: string | null,
): Promise<boolean> {
  if (userId == null || sessionToken == null) {
    return false;
  }

  const claims = verifyCheckoutSession(sessionToken);
  if (claims?.kind !== "plan") {
    return false;
  }

  try {
    return await hasExactLiveSubscription(userId, claims.planCode);
  } catch {
    // Best-effort: the final subscribe-time check remains the hard backstop
    // against an actual duplicate purchase.
    return false;
  }
}

export async function GET(request: NextRequest) {
  const { userId } = await auth();
  const sessionToken = request.headers.get(CHECKOUT_SESSION_HEADER);
  const alreadySubscribed = await resolveAlreadySubscribed(
    userId,
    sessionToken,
  );
  return NextResponse.json(
    { alreadySubscribed },
    { headers: { "Cache-Control": "no-store" } },
  );
}
