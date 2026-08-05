import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { recurlyReconcileMessageSource } from "@/lib/message-inbox/sources/recurly-reconcile";
import { CONVERTS_TO_PLAN_CODE_FIELD } from "@/lib/recurly/intro-conversion";

const mocks = vi.hoisted(() => ({
  getSubscription: vi.fn(),
  getPlan: vi.fn(),
  createSubscriptionChange: vi.fn(),
}));

vi.mock("@/lib/recurly/client", () => ({
  recurlyCodeId: (code: string) => `code-${code}`,
  getRecurlyClient: () => ({
    getSubscription: mocks.getSubscription,
    getPlan: mocks.getPlan,
    createSubscriptionChange: mocks.createSubscriptionChange,
  }),
}));

const introPlanCode = "nrplus-intro-6mo";
const monthlyPlanCode = "nrplus-monthly";

const payload = {
  subscriptionApiId: "sub_intro",
  targetPlanCode: monthlyPlanCode,
  exportDate: "2026-07-13",
};

const freshIntroSubscription = {
  id: "sub_intro",
  state: "active",
  plan: { code: introPlanCode },
  pendingChange: null,
  customFields: [],
  currentPeriodEndsAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
};

const consoleErrorSpy = vi.spyOn(console, "error");

beforeEach(() => {
  vi.clearAllMocks();
  consoleErrorSpy.mockImplementation(() => {});
  mocks.getSubscription.mockResolvedValue(freshIntroSubscription);
  mocks.getPlan.mockResolvedValue({
    code: introPlanCode,
    customFields: [
      { name: CONVERTS_TO_PLAN_CODE_FIELD, value: monthlyPlanCode },
    ],
  });
  mocks.createSubscriptionChange.mockResolvedValue({ id: "change_1" });
});

afterEach(() => {
  consoleErrorSpy.mockReset();
});

describe("recurlyReconcileMessageSource.parse", () => {
  it("accepts a reconcile payload", () => {
    expect(recurlyReconcileMessageSource.parse(payload)).toEqual(payload);
  });

  it("rejects a payload missing the subscription id", () => {
    expect(
      recurlyReconcileMessageSource.parse({
        targetPlanCode: monthlyPlanCode,
        exportDate: "2026-07-13",
      }),
    ).toBeNull();
  });
});

describe("recurlyReconcileMessageSource.process", () => {
  it("schedules the conversion against the freshly fetched subscription", async () => {
    await expect(
      recurlyReconcileMessageSource.process(payload),
    ).resolves.toEqual({ outcome: "done" });

    expect(mocks.getSubscription).toHaveBeenCalledWith("sub_intro");
    expect(mocks.createSubscriptionChange).toHaveBeenCalledWith("sub_intro", {
      planCode: monthlyPlanCode,
      timeframe: "term_end",
    });
  });

  it("completes without scheduling when the live subscription is exempt", async () => {
    mocks.getSubscription.mockResolvedValue({
      ...freshIntroSubscription,
      customFields: [{ name: "conversion_exempt", value: "true" }],
    });

    await expect(
      recurlyReconcileMessageSource.process(payload),
    ).resolves.toEqual({ outcome: "done" });
    expect(mocks.createSubscriptionChange).not.toHaveBeenCalled();
  });

  it("completes without scheduling when the change is already in place", async () => {
    mocks.getSubscription.mockResolvedValue({
      ...freshIntroSubscription,
      pendingChange: { plan: { code: monthlyPlanCode } },
    });

    await expect(
      recurlyReconcileMessageSource.process(payload),
    ).resolves.toEqual({ outcome: "done" });
    expect(mocks.createSubscriptionChange).not.toHaveBeenCalled();
  });

  it("completes as done without overwriting a conflicting pending change, even near renewal", async () => {
    mocks.getSubscription.mockResolvedValue({
      ...freshIntroSubscription,
      pendingChange: { plan: { code: "nrplus-annual" } },
      currentPeriodEndsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    });

    await expect(
      recurlyReconcileMessageSource.process(payload),
    ).resolves.toEqual({ outcome: "done" });
    expect(mocks.createSubscriptionChange).not.toHaveBeenCalled();
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      "Intro conversion conflicts with an existing pending change; leaving the pending change in place for manual review",
      expect.objectContaining({ pendingPlanCode: "nrplus-annual" }),
    );
    expect(consoleErrorSpy).not.toHaveBeenCalledWith(
      "Intro plan subscription is near renewal with no scheduled conversion; it is about to re-bill the intro fee",
      expect.anything(),
    );
  });

  it("alerts on a near-renewal subscription whose change is still missing after the ensure attempt", async () => {
    mocks.getSubscription.mockResolvedValue({
      ...freshIntroSubscription,
      id: null,
      currentPeriodEndsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    });

    await expect(
      recurlyReconcileMessageSource.process(payload),
    ).resolves.toEqual({ outcome: "done" });
    expect(mocks.createSubscriptionChange).not.toHaveBeenCalled();
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      "Intro plan subscription is near renewal with no scheduled conversion; it is about to re-bill the intro fee",
      expect.objectContaining({ planCode: introPlanCode }),
    );
  });

  it("propagates a live fetch failure so the drain retries with backoff", async () => {
    mocks.getSubscription.mockRejectedValue(new Error("recurly down"));

    await expect(
      recurlyReconcileMessageSource.process(payload),
    ).rejects.toThrow("recurly down");
  });

  it("propagates a scheduling failure so the drain retries with backoff", async () => {
    mocks.createSubscriptionChange.mockRejectedValue(new Error("recurly down"));

    await expect(
      recurlyReconcileMessageSource.process(payload),
    ).rejects.toThrow("recurly down");
  });
});
