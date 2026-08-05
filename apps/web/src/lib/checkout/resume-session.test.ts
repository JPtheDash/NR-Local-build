import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockReadCheckoutResume = vi.hoisted(() => vi.fn());
const mockCreateCheckoutSession = vi.hoisted(() => vi.fn());

vi.mock("@/lib/checkout/resume", () => ({
  readCheckoutResume: mockReadCheckoutResume,
}));

vi.mock("@/lib/checkout/create-session", () => ({
  createCheckoutSession: mockCreateCheckoutSession,
}));

import { resumeCheckoutSession } from "@/lib/checkout/resume-session";

const planResume = {
  kind: "plan" as const,
  planCode: "nr-monthly",
  addonCodes: ["nr-print"],
  couponCode: "SAVE10",
  updatedAt: 1_700_000_000,
  exp: 1_700_086_400,
};

beforeEach(() => {
  mockReadCheckoutResume.mockReset();
  mockCreateCheckoutSession.mockReset();
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2023-11-14T22:13:20.000Z"));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("resumeCheckoutSession", () => {
  it("returns NOT_FOUND when the resume record is missing", async () => {
    mockReadCheckoutResume.mockResolvedValue(null);

    const result = await resumeCheckoutSession("user_123");

    expect(result).toEqual({
      ok: false,
      code: "NOT_FOUND",
      message: "Plan, product, or item not found.",
    });
    expect(mockCreateCheckoutSession).not.toHaveBeenCalled();
  });

  it("returns NOT_FOUND when the resume record is expired", async () => {
    mockReadCheckoutResume.mockResolvedValue({
      ...planResume,
      exp: 1_700_000_000,
    });

    const result = await resumeCheckoutSession("user_123");

    expect(result).toEqual({
      ok: false,
      code: "NOT_FOUND",
      message: "Plan, product, or item not found.",
    });
    expect(mockCreateCheckoutSession).not.toHaveBeenCalled();
  });

  it("returns NOT_FOUND when plan resume data is incomplete", async () => {
    mockReadCheckoutResume.mockResolvedValue({
      kind: "plan",
      updatedAt: 1_700_000_000,
      exp: 1_700_086_400,
    });

    const result = await resumeCheckoutSession("user_123");

    expect(result).toEqual({
      ok: false,
      code: "NOT_FOUND",
      message: "Plan, product, or item not found.",
    });
    expect(mockCreateCheckoutSession).not.toHaveBeenCalled();
  });

  it("re-validates and re-prices the stored checkout inputs", async () => {
    mockReadCheckoutResume.mockResolvedValue(planResume);
    mockCreateCheckoutSession.mockResolvedValue({
      ok: true,
      pricing: {
        lineItems: [
          { description: "NR Digital Subscription", amountCents: 899 },
        ],
        subtotalCents: 899,
        taxCents: 0,
        totalCents: 899,
        currency: "USD",
      },
      claims: {},
      sessionToken: "session-token",
    });

    const result = await resumeCheckoutSession("user_123");

    expect(result).toEqual({
      ok: true,
      pricing: {
        lineItems: [
          { description: "NR Digital Subscription", amountCents: 899 },
        ],
        subtotalCents: 899,
        taxCents: 0,
        totalCents: 899,
        currency: "USD",
      },
      claims: {},
      sessionToken: "session-token",
    });
    expect(mockCreateCheckoutSession).toHaveBeenCalledWith(
      {
        kind: "plan",
        planCode: "nr-monthly",
        addonCodes: ["nr-print"],
        couponCode: "SAVE10",
      },
      "user_123",
    );
  });

  it("forwards returnUrl when present in the stored resume record", async () => {
    mockReadCheckoutResume.mockResolvedValue({
      ...planResume,
      returnUrl: "/account",
    });
    mockCreateCheckoutSession.mockResolvedValue({
      ok: true,
      pricing: {
        lineItems: [
          { description: "NR Digital Subscription", amountCents: 899 },
        ],
        subtotalCents: 899,
        taxCents: 0,
        totalCents: 899,
        currency: "USD",
      },
      claims: {},
      sessionToken: "session-token",
    });

    await resumeCheckoutSession("user_123");

    expect(mockCreateCheckoutSession).toHaveBeenCalledWith(
      {
        kind: "plan",
        planCode: "nr-monthly",
        addonCodes: ["nr-print"],
        couponCode: "SAVE10",
        returnUrl: "/account",
      },
      "user_123",
    );
  });
});
