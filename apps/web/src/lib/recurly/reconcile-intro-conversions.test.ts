import { Readable } from "node:stream";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CONVERTS_TO_PLAN_CODE_FIELD } from "@/lib/recurly/intro-conversion";
import { reconcileIntroConversions } from "@/lib/recurly/reconcile-intro-conversions";

const mocks = vi.hoisted(() => ({
  listPlans: vi.fn(),
  getLatestExportDate: vi.fn(),
  downloadExportFile: vi.fn(),
  enqueueMessage: vi.fn(),
}));

vi.mock("@/lib/recurly/client", () => ({
  recurlyCodeId: (code: string) => `code-${code}`,
  getRecurlyClient: () => ({
    listPlans: mocks.listPlans,
  }),
}));

vi.mock("@/lib/recurly/exports", () => ({
  getLatestExportDate: mocks.getLatestExportDate,
  downloadExportFile: mocks.downloadExportFile,
}));

vi.mock("@/lib/message-inbox/enqueue", () => ({
  enqueueMessage: mocks.enqueueMessage,
}));

const introPlanCode = "nrplus-intro-6mo";
const monthlyPlanCode = "nrplus-monthly";
const monthlyPlanId = "qc3ovhjr8n9z";

const introPlan = {
  code: introPlanCode,
  id: "tr5kdmqw2b7x",
  customFields: [{ name: CONVERTS_TO_PLAN_CODE_FIELD, value: monthlyPlanCode }],
};

const monthlyPlan = {
  code: monthlyPlanCode,
  id: monthlyPlanId,
  customFields: [],
};

const subscriptionsFileName =
  "national_review_subscriptions_v7_20260713.csv.gz";
const pendingChangesFileName =
  "national_review_subscriptions_pending_changes_20260713.csv.gz";

const subscriptionsHeader =
  "uuid,subscription_api_id,account_code,plan_code,state,current_period_ends_at,Price Segment,Convert To Plan Code Exclusion";
const pendingChangesHeader =
  "subscription_uuid,subscription_api_id,change_type,pending_plan_api_id,change_scheduled_at";

const expectedIntroEnqueue = {
  source: "recurly-reconcile",
  messageId: "2026-07-13:sub_intro",
  groupKey: "sub_intro",
  payload: {
    subscriptionApiId: "sub_intro",
    targetPlanCode: monthlyPlanCode,
    exportDate: "2026-07-13",
  },
};

function stubExportFiles(subscriptionsCsv: string, pendingChangesCsv: string) {
  mocks.downloadExportFile.mockImplementation(
    (_date: string, matchesName: (name: string) => boolean) => {
      if (matchesName(pendingChangesFileName)) {
        return Promise.resolve(Readable.from(pendingChangesCsv));
      }
      if (matchesName(subscriptionsFileName)) {
        return Promise.resolve(Readable.from(subscriptionsCsv));
      }
      return Promise.reject(
        new Error("matcher matched neither export file name"),
      );
    },
  );
}

const consoleErrorSpy = vi.spyOn(console, "error");

beforeEach(() => {
  vi.clearAllMocks();
  consoleErrorSpy.mockImplementation(() => {});
  mocks.listPlans.mockReturnValue({
    *each() {
      yield introPlan;
      yield monthlyPlan;
    },
  });
  mocks.getLatestExportDate.mockResolvedValue("2026-07-13");
  mocks.enqueueMessage.mockResolvedValue(undefined);
});

afterEach(() => {
  consoleErrorSpy.mockReset();
});

describe("reconcileIntroConversions", () => {
  it("enqueues an active intro subscription and skips other plans, inactive, and exempt rows", async () => {
    stubExportFiles(
      [
        subscriptionsHeader,
        "u1,sub_intro,acct1,nrplus-intro-6mo,active,2026-10-01,US,",
        "u2,sub_monthly,acct2,nrplus-monthly,active,2026-10-01,US,",
        "u3,sub_expired,acct3,nrplus-intro-6mo,expired,2026-05-01,US,",
        "u4,sub_exempt,acct4,nrplus-intro-6mo,active,2026-10-01,US,true",
      ].join("\n"),
      pendingChangesHeader,
    );

    const result = await reconcileIntroConversions();

    expect(result).toEqual({ scanned: 2, enqueued: 1 });
    expect(mocks.enqueueMessage).toHaveBeenCalledTimes(1);
    expect(mocks.enqueueMessage).toHaveBeenCalledWith(expectedIntroEnqueue);
  });

  it("collapses duplicate rows for the same subscription into one enqueue", async () => {
    stubExportFiles(
      [
        subscriptionsHeader,
        "u1,sub_intro,acct1,nrplus-intro-6mo,active,2026-10-01,US,",
        "u1,sub_intro,acct1,nrplus-intro-6mo,active,2026-10-01,US,",
      ].join("\n"),
      pendingChangesHeader,
    );

    const result = await reconcileIntroConversions();

    expect(result).toEqual({ scanned: 2, enqueued: 1 });
    expect(mocks.enqueueMessage).toHaveBeenCalledTimes(1);
  });

  it("does not enqueue a candidate whose pending change already points at the target plan", async () => {
    stubExportFiles(
      [
        subscriptionsHeader,
        "u1,sub_intro,acct1,nrplus-intro-6mo,active,2026-10-01,US,",
      ].join("\n"),
      [
        pendingChangesHeader,
        `u1,sub_intro,plan_change,${monthlyPlanId},2026-10-01`,
      ].join("\n"),
    );

    const result = await reconcileIntroConversions();

    expect(result).toEqual({ scanned: 1, enqueued: 0 });
    expect(mocks.enqueueMessage).not.toHaveBeenCalled();
  });

  it("enqueues a candidate whose pending change points at the wrong plan", async () => {
    stubExportFiles(
      [
        subscriptionsHeader,
        "u1,sub_intro,acct1,nrplus-intro-6mo,active,2026-10-01,US,",
      ].join("\n"),
      [
        pendingChangesHeader,
        "u1,sub_intro,plan_change,some_other_plan_id,2026-10-01",
      ].join("\n"),
    );

    const result = await reconcileIntroConversions();

    expect(result).toEqual({ scanned: 1, enqueued: 1 });
    expect(mocks.enqueueMessage).toHaveBeenCalledWith(expectedIntroEnqueue);
  });

  it("treats rows as non-exempt when the exemption column is absent", async () => {
    stubExportFiles(
      [
        "uuid,subscription_api_id,account_code,plan_code,state,current_period_ends_at",
        "u1,sub_intro,acct1,nrplus-intro-6mo,active,2026-10-01",
      ].join("\n"),
      pendingChangesHeader,
    );

    const result = await reconcileIntroConversions();

    expect(result).toEqual({ scanned: 1, enqueued: 1 });
    expect(mocks.enqueueMessage).toHaveBeenCalledWith(expectedIntroEnqueue);
  });

  it("does not touch exports when no plan carries the conversion field", async () => {
    mocks.listPlans.mockReturnValue({
      *each() {
        yield monthlyPlan;
      },
    });

    const result = await reconcileIntroConversions();

    expect(result).toEqual({ scanned: 0, enqueued: 0 });
    expect(mocks.getLatestExportDate).not.toHaveBeenCalled();
    expect(mocks.downloadExportFile).not.toHaveBeenCalled();
  });

  it("skips the pending-changes download when the subscriptions file yields no candidates", async () => {
    stubExportFiles(
      [
        subscriptionsHeader,
        "u2,sub_monthly,acct2,nrplus-monthly,active,2026-10-01,US,",
      ].join("\n"),
      pendingChangesHeader,
    );

    const result = await reconcileIntroConversions();

    expect(result).toEqual({ scanned: 0, enqueued: 0 });
    expect(mocks.downloadExportFile).toHaveBeenCalledTimes(1);
  });

  it("stops at the enqueue ceiling and logs the anomaly", async () => {
    const rows = Array.from(
      { length: 5001 },
      (_, index) =>
        `u${index},sub_${index},acct${index},nrplus-intro-6mo,active,2026-10-01,US,`,
    );
    stubExportFiles(
      [subscriptionsHeader, ...rows].join("\n"),
      pendingChangesHeader,
    );

    const result = await reconcileIntroConversions();

    expect(result.scanned).toBe(5001);
    expect(result.enqueued).toBe(5000);
    expect(mocks.enqueueMessage).toHaveBeenCalledTimes(5000);
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      "Intro conversion reconciliation enqueue ceiling reached; the candidate set is anomalously large",
      expect.objectContaining({ candidates: 5001, dropped: 1 }),
    );
  });
});
