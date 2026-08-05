import { randomUUID } from "node:crypto";

import { CHECKOUT_JWT_TTL_SECONDS } from "@/lib/checkout-session";
import type { CheckoutSessionClaims } from "@/lib/checkout-session";

export function getDefaultClaims(): Pick<
  CheckoutSessionClaims,
  "typ" | "sid" | "currency" | "idk" | "iat" | "exp"
> {
  const now = Math.floor(Date.now() / 1000);

  return {
    typ: "checkout",
    sid: randomUUID(),
    currency: "USD",
    idk: randomUUID(),
    iat: now,
    exp: now + CHECKOUT_JWT_TTL_SECONDS,
  };
}
