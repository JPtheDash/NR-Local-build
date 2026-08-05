import { checkRateLimit } from "@vercel/firewall";

/**
 * Vercel WAF rule ids (Firewall → rule condition `@vercel/firewall`) shared by
 * every unauthenticated endpoint that takes an email address. To an attacker
 * those endpoints are interchangeable — each one confirms or collects an
 * address — so they share one counter rather than one policy per route. The
 * limits live on the rules in the dashboard; only the ids exist in code.
 */
export const PUBLIC_EMAIL_IP_RATE_LIMIT_ID = "public-email-ip";
export const PUBLIC_EMAIL_ADDRESS_RATE_LIMIT_ID = "public-email-address";

// Per-user cap for authenticated device-token registration, keyed by Clerk
// userId, so one account can't churn tokens to grow the table and trigger
// projection work indefinitely. Limit/window live on the dashboard rule.
export const DEVICE_TOKEN_REGISTER_RATE_LIMIT_ID = "device-token-register";

export type RateLimitOptions = Readonly<{
  request: Request;
  /** Custom counting bucket (e.g. an email); defaults to the client IP. */
  rateLimitKey?: string;
}>;

/**
 * True when the Vercel WAF rate-limit rule with `rateLimitId` reports the
 * caller over its limit. The limit and window live on the dashboard rule, not
 * in code. Fails open — locally and in tests there is no firewall, a missing
 * rule returns not-found, and an outage must not take the endpoint down.
 */
export async function isRateLimited(
  rateLimitId: string,
  { request, rateLimitKey }: RateLimitOptions,
): Promise<boolean> {
  try {
    const { rateLimited } = await checkRateLimit(rateLimitId, {
      request,
      rateLimitKey,
    });
    return rateLimited;
  } catch {
    return false;
  }
}
