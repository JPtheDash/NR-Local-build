import { describe, expect, it } from "vitest";

import { checkoutSessionRequestSchema } from "@/lib/checkout/session-schemas";

describe("checkoutSessionRequestSchema returnUrl", () => {
  it("accepts a relative returnUrl on a plan request", () => {
    const result = checkoutSessionRequestSchema.safeParse({
      kind: "plan",
      planCode: "nr-monthly",
      returnUrl: "/account/settings",
    });

    expect(result.success).toBe(true);
  });

  it("rejects an absolute returnUrl", () => {
    const result = checkoutSessionRequestSchema.safeParse({
      kind: "plan",
      planCode: "nr-monthly",
      returnUrl: "https://evil.com",
    });

    expect(result.success).toBe(false);
  });

  it("rejects a protocol-relative returnUrl", () => {
    const result = checkoutSessionRequestSchema.safeParse({
      kind: "plan",
      planCode: "nr-monthly",
      returnUrl: "//evil.com",
    });

    expect(result.success).toBe(false);
  });

  it("succeeds when returnUrl is omitted", () => {
    const result = checkoutSessionRequestSchema.safeParse({
      kind: "plan",
      planCode: "nr-monthly",
    });

    expect(result.success).toBe(true);
  });
});
