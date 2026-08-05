import type { Readable } from "node:stream";

import { parse } from "csv-parse";

import { enqueueMessage } from "@/lib/message-inbox/enqueue";
import { RECURLY_RECONCILE_SOURCE } from "@/lib/message-inbox/sources/recurly-reconcile";
import type { RecurlyReconcilePayload } from "@/lib/message-inbox/sources/recurly-reconcile";
import { getRecurlyClient } from "@/lib/recurly/client";
import { readCustomField } from "@/lib/recurly/custom-fields";
import { downloadExportFile, getLatestExportDate } from "@/lib/recurly/exports";
import {
  CONVERSION_EXEMPT_FIELD,
  CONVERTS_TO_PLAN_CODE_FIELD,
} from "@/lib/recurly/intro-conversion";

// Flood protection for the shared inbox: only a systemic anomaly (e.g. the
// exempt column disappearing) produces this many candidates, and that needs
// human eyes, not 80K queued rows.
const MAX_ENQUEUES = 5000;

const PENDING_CHANGES_FILE = /pending_changes/;
const SUBSCRIPTIONS_FILE = /subscriptions/;

// The export column is headed by the field's admin-console label ("Convert To
// Plan Code Exclusion"), not its API name — accept both in case it is renamed.
const EXEMPT_COLUMNS = [
  CONVERSION_EXEMPT_FIELD,
  "convert_to_plan_code_exclusion",
];

export type ReconcileIntroConversionsResult = {
  scanned: number;
  enqueued: number;
};

type IntroPlanTarget = {
  targetPlanCode: string;
  targetPlanId: string | null;
};

// The subscriptions export carries plan codes, but the pending-changes export
// only carries pending_plan_api_id — capture both from a single plan listing.
async function fetchIntroPlanTargets(): Promise<Map<string, IntroPlanTarget>> {
  const targetCodes = new Map<string, string>();
  const planIds = new Map<string, string>();
  const pager = getRecurlyClient().listPlans({ params: { limit: 200 } });
  for await (const plan of pager.each()) {
    if (plan.code != null) {
      if (plan.id != null) {
        planIds.set(plan.code, plan.id);
      }
      const target = readCustomField(
        plan.customFields,
        CONVERTS_TO_PLAN_CODE_FIELD,
      );
      if (target != null) {
        targetCodes.set(plan.code, target);
      }
    }
  }
  return new Map(
    [...targetCodes].map(([planCode, targetPlanCode]) => [
      planCode,
      { targetPlanCode, targetPlanId: planIds.get(targetPlanCode) ?? null },
    ]),
  );
}

// Export column headers use each field's configured label, and Recurly adds
// columns across export versions — match on normalized names, never position.
function normalizeHeader(header: string): string {
  return header
    .trim()
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, "_");
}

type CsvRow = Record<string, string | undefined>;

function toCsvRow(value: unknown): CsvRow {
  const record = typeof value === "object" && value != null ? value : {};
  const entries = Object.entries(record).filter(
    (entry): entry is [string, string] => typeof entry[1] === "string",
  );
  return Object.fromEntries(entries);
}

async function* parseCsv(stream: Readable): AsyncGenerator<CsvRow> {
  const parser = stream.pipe(
    parse({
      bom: true,
      columns: (headers: string[]) => headers.map(normalizeHeader),
      skipEmptyLines: true,
    }),
  );
  for await (const row of parser) {
    yield toCsvRow(row);
  }
}

type Candidate = {
  subscriptionApiId: string;
  target: IntroPlanTarget;
};

async function collectCandidates(
  stream: Readable,
  planTargets: Map<string, IntroPlanTarget>,
): Promise<{ candidates: Map<string, Candidate>; scanned: number }> {
  const candidates = new Map<string, Candidate>();
  let scanned = 0;
  for await (const row of parseCsv(stream)) {
    const planCode = row.plan_code;
    const target = planCode == null ? undefined : planTargets.get(planCode);
    if (target != null && row.state === "active") {
      scanned += 1;
      // An absent exemption column safely widens the candidate set — exemption
      // is re-checked against the live subscription before any write.
      const exempt = EXEMPT_COLUMNS.some(
        (column) => (row[column] ?? "") !== "",
      );
      const subscriptionApiId = row.subscription_api_id;
      if (!exempt && subscriptionApiId !== "" && subscriptionApiId != null) {
        candidates.set(subscriptionApiId, { subscriptionApiId, target });
      }
    }
  }
  return { candidates, scanned };
}

async function removeCandidatesWithExpectedChange(
  stream: Readable,
  candidates: Map<string, Candidate>,
): Promise<void> {
  for await (const row of parseCsv(stream)) {
    const subscriptionApiId = row.subscription_api_id;
    const candidate =
      subscriptionApiId == null ? undefined : candidates.get(subscriptionApiId);
    // A pending change to any other plan keeps the row a candidate so the
    // live re-check can surface the mismatch.
    if (
      subscriptionApiId != null &&
      candidate?.target.targetPlanId != null &&
      row.pending_plan_api_id === candidate.target.targetPlanId
    ) {
      candidates.delete(subscriptionApiId);
    }
  }
}

async function enqueueCandidate(
  candidate: Candidate,
  exportDate: string,
): Promise<void> {
  const payload: RecurlyReconcilePayload = {
    subscriptionApiId: candidate.subscriptionApiId,
    targetPlanCode: candidate.target.targetPlanCode,
    exportDate,
  };
  // Keyed per export date: re-running the same night's scan collapses to
  // no-ops, while a later night's file can re-enqueue the same subscription.
  await enqueueMessage({
    source: RECURLY_RECONCILE_SOURCE,
    messageId: `${exportDate}:${candidate.subscriptionApiId}`,
    groupKey: candidate.subscriptionApiId,
    payload,
  });
}

export async function reconcileIntroConversions(): Promise<ReconcileIntroConversionsResult> {
  const planTargets = await fetchIntroPlanTargets();
  if (planTargets.size === 0) {
    return { scanned: 0, enqueued: 0 };
  }

  const exportDate = await getLatestExportDate();

  const subscriptionsCsv = await downloadExportFile(
    exportDate,
    (name) => SUBSCRIPTIONS_FILE.test(name) && !PENDING_CHANGES_FILE.test(name),
  );
  const { candidates, scanned } = await collectCandidates(
    subscriptionsCsv,
    planTargets,
  );

  if (candidates.size > 0) {
    const pendingChangesCsv = await downloadExportFile(exportDate, (name) =>
      PENDING_CHANGES_FILE.test(name),
    );
    await removeCandidatesWithExpectedChange(pendingChangesCsv, candidates);
  }

  const queue = candidates.values().toArray();
  const overflow = queue.length - MAX_ENQUEUES;
  if (overflow > 0) {
    // eslint-disable-next-line no-console
    console.error(
      "Intro conversion reconciliation enqueue ceiling reached; the candidate set is anomalously large",
      { exportDate, candidates: queue.length, dropped: overflow },
    );
  }

  let enqueued = 0;
  for (const candidate of queue.slice(0, MAX_ENQUEUES)) {
    await enqueueCandidate(candidate, exportDate);
    enqueued += 1;
  }

  return { scanned, enqueued };
}
