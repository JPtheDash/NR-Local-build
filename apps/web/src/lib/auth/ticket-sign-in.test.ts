import { describe, expect, it, vi } from "vitest";
import type { SignInFutureResource } from "@clerk/shared/types";

import { completeTicketSignIn } from "@/lib/auth/ticket-sign-in";

vi.mock("@clerk/shared/error", () => ({
  isClerkError: () => false,
}));

vi.mock("@clerk/nextjs/errors", () => ({
  isClerkAPIResponseError: () => false,
}));

function buildSignIn(
  overrides: Partial<SignInFutureResource> = {},
): SignInFutureResource {
  return {
    status: "complete",
    create: vi.fn().mockResolvedValue({}),
    finalize: vi.fn().mockResolvedValue({}),
    ...overrides,
  } as unknown as SignInFutureResource;
}

describe("completeTicketSignIn", () => {
  it("returns false when signIn is null", async () => {
    expect(await completeTicketSignIn(null, "ticket_1")).toBe(false);
  });

  it("returns false when signIn is undefined", async () => {
    expect(await completeTicketSignIn(undefined, "ticket_1")).toBe(false);
  });

  it("returns true on a full success", async () => {
    const signIn = buildSignIn();

    expect(await completeTicketSignIn(signIn, "ticket_1")).toBe(true);
    expect(signIn.create).toHaveBeenCalledWith({
      strategy: "ticket",
      ticket: "ticket_1",
    });
    expect(signIn.finalize).toHaveBeenCalled();
  });

  it("returns false when create fails", async () => {
    const signIn = buildSignIn({
      create: vi.fn().mockRejectedValue(new Error("network error")),
    });

    expect(await completeTicketSignIn(signIn, "ticket_1")).toBe(false);
    expect(signIn.finalize).not.toHaveBeenCalled();
  });

  it("returns false when status is not complete", async () => {
    const signIn = buildSignIn({ status: "needs_first_factor" });

    expect(await completeTicketSignIn(signIn, "ticket_1")).toBe(false);
    expect(signIn.finalize).not.toHaveBeenCalled();
  });

  it("returns false when finalize fails", async () => {
    const signIn = buildSignIn({
      finalize: vi.fn().mockRejectedValue(new Error("network error")),
    });

    expect(await completeTicketSignIn(signIn, "ticket_1")).toBe(false);
  });
});
