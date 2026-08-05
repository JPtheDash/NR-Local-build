import { z } from "zod";

import type {
  MessageProcessResult,
  MessageSource,
} from "@/lib/message-inbox/sources";
import { getRecurlyClient } from "@/lib/recurly/client";
import { reconcileSubscription } from "@/lib/recurly/reconcile-subscription";

export const RECURLY_RECONCILE_SOURCE = "recurly-reconcile";

export const recurlyReconcilePayloadSchema = z.object({
  subscriptionApiId: z.string().min(1),
  targetPlanCode: z.string().min(1),
  exportDate: z.string().min(1),
});

export type RecurlyReconcilePayload = z.infer<
  typeof recurlyReconcilePayloadSchema
>;

// The export scan that enqueued this row is up to ~24h stale, so the payload
// is only a pointer — every decision is made against the freshly fetched
// subscription. Failures throw; the drain retries with backoff.
export const recurlyReconcileMessageSource: MessageSource<RecurlyReconcilePayload> =
  {
    parse: (payload) => {
      const parsed = recurlyReconcilePayloadSchema.safeParse(payload);
      return parsed.success ? parsed.data : null;
    },
    process: async (payload): Promise<MessageProcessResult> => {
      const subscription = await getRecurlyClient().getSubscription(
        payload.subscriptionApiId,
      );
      await reconcileSubscription(subscription, payload.targetPlanCode);
      return { outcome: "done" };
    },
  };
