import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  CONVERSION_EXEMPT_FIELD,
  CONVERTS_TO_PLAN_CODE_FIELD,
  ensureIntroConversionScheduled,
} from "@/lib/recurly/intro-conversion";

const mocks = vi.hoisted(() => ({
  getPlan: vi.fn(),
  createSubscriptionChange: vi.fn(),
}));

vi.mock("@/lib/recurly/client", () => ({
  recurlyCodeId: (code: string) => `code-${code}`,
  getRecurlyClient: () => ({
    getPlan: mocks.getPlan,
    createSubscriptionChange: mocks.createSubscriptionChange,
  }),
}));

const introPlanCode = "nrplus-intro-6mo";
const monthlyPlanCode = "nrplus-monthly";

const introPlan = {
  customFields: [{ name: CONVERTS_TO_PLAN_CODE_FIELD, value: monthlyPlanCode }],
};

const activeIntroSubscription = {
  id: "sub_intro",
  state: "active",
  plan: { code: introPlanCode },
};

const consoleErrorSpy = vi.spyOn(console, "error");

beforeEach(() => {
  vi.clearAllMocks();
  consoleErrorSpy.mockImplementation(() => {});
  mocks.getPlan.mockResolvedValue(introPlan);
  mocks.createSubscriptionChange.mockResolvedValue({ id: "change_1" });
});

afterEach(() => {
  consoleErrorSpy.mockReset();
});

describe("ensureIntroConversionScheduled", () => {
  it("schedules a term_end change to the target plan for an active intro subscription", async () => {
    const result = await ensureIntroConversionScheduled(
      activeIntroSubscription,
    );

    expect(result).toBe("scheduled");
    expect(mocks.getPlan).toHaveBeenCalledWith(`code-${introPlanCode}`);
    expect(mocks.createSubscriptionChange).toHaveBeenCalledWith("sub_intro", {
      planCode: monthlyPlanCode,
      timeframe: "term_end",
    });
  });

  it("skips when a matching pending change is already scheduled", async () => {
    const result = await ensureIntroConversionScheduled({
      ...activeIntroSubscription,
      pendingChange: { plan: { code: monthlyPlanCode } },
    });

    expect(result).toBe("skipped");
    expect(mocks.createSubscriptionChange).not.toHaveBeenCalled();
  });

  it("returns conflict and alerts instead of overwriting a pending change to a different plan", async () => {
    const result = await ensureIntroConversionScheduled({
      ...activeIntroSubscription,
      pendingChange: { plan: { code: "nrplus-annual" } },
    });

    expect(result).toBe("conflict");
    expect(mocks.createSubscriptionChange).not.toHaveBeenCalled();
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      "Intro conversion conflicts with an existing pending change; leaving the pending change in place for manual review",
      {
        subscriptionId: "sub_intro",
        planCode: introPlanCode,
        pendingPlanCode: "nrplus-annual",
        targetPlanCode: monthlyPlanCode,
      },
    );
  });

  it("returns conflict when the pending change carries no plan code", async () => {
    const result = await ensureIntroConversionScheduled({
      ...activeIntroSubscription,
      pendingChange: { quantity: 2 },
    });

    expect(result).toBe("conflict");
    expect(mocks.createSubscriptionChange).not.toHaveBeenCalled();
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      "Intro conversion conflicts with an existing pending change; leaving the pending change in place for manual review",
      expect.objectContaining({ pendingPlanCode: null }),
    );
  });

  it("never re-attaches the change for a canceled subscription", async () => {
    const result = await ensureIntroConversionScheduled({
      ...activeIntroSubscription,
      state: "canceled",
      pendingChange: null,
    });

    expect(result).toBe("skipped");
    expect(mocks.getPlan).not.toHaveBeenCalled();
    expect(mocks.createSubscriptionChange).not.toHaveBeenCalled();
  });

  it("skips expired subscriptions", async () => {
    const result = await ensureIntroConversionScheduled({
      ...activeIntroSubscription,
      state: "expired",
    });

    expect(result).toBe("skipped");
    expect(mocks.createSubscriptionChange).not.toHaveBeenCalled();
  });

  it("skips subscriptions with the conversion_exempt custom field set", async () => {
    const result = await ensureIntroConversionScheduled({
      ...activeIntroSubscription,
      customFields: [{ name: CONVERSION_EXEMPT_FIELD, value: "true" }],
    });

    expect(result).toBe("skipped");
    expect(mocks.getPlan).not.toHaveBeenCalled();
    expect(mocks.createSubscriptionChange).not.toHaveBeenCalled();
  });

  it("skips when the plan carries no conversion field, after a single plan fetch", async () => {
    mocks.getPlan.mockResolvedValue({ customFields: [] });

    const result = await ensureIntroConversionScheduled(
      activeIntroSubscription,
    );

    expect(result).toBe("skipped");
    expect(mocks.getPlan).toHaveBeenCalledTimes(1);
    expect(mocks.createSubscriptionChange).not.toHaveBeenCalled();
  });

  it("skips when the subscription id is missing", async () => {
    const result = await ensureIntroConversionScheduled({
      ...activeIntroSubscription,
      id: null,
    });

    expect(result).toBe("skipped");
    expect(mocks.createSubscriptionChange).not.toHaveBeenCalled();
  });

  it("skips when the plan code is missing", async () => {
    const result = await ensureIntroConversionScheduled({
      ...activeIntroSubscription,
      plan: {},
    });

    expect(result).toBe("skipped");
    expect(mocks.createSubscriptionChange).not.toHaveBeenCalled();
  });
});
