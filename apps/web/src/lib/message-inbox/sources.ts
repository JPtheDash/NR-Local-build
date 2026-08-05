import { customerioMessageSource } from "@/lib/message-inbox/sources/customerio";
import { recurlyMessageSource } from "@/lib/message-inbox/sources/recurly";
import {
  RECURLY_RECONCILE_SOURCE,
  recurlyReconcileMessageSource,
} from "@/lib/message-inbox/sources/recurly-reconcile";
import { sanityArticleStatusMessageSource } from "@/lib/message-inbox/sources/sanity-article-status";

export type MessageProcessResult =
  | { outcome: "done" }
  // Transient or not-yet-resolvable; the drain applies backoff and retries.
  | { outcome: "retry"; reason: string };

export type MessageSource<T = unknown> = {
  // Re-validate at the boundary: rows can be hand-edited for replay, and the
  // ingest-time schema may have changed since the row was written.
  parse: (payload: unknown) => T | null;
  process: (payload: T) => Promise<MessageProcessResult>;
  // Override for sources whose side effects are not idempotent (Slack posts);
  // omit to use the drain default.
  maxAttempts?: number;
};

// Registry entries are authored with their own payload type; process is only
// ever called with what that same source's parse returned, so erasing T to
// unknown here to fit one heterogeneous map is safe.
function toRegisteredSource<T>(source: MessageSource<T>): MessageSource {
  // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- erasing a source's own payload type to share one heterogeneous registry; process is only ever called with what this source's own parse returned
  return source as unknown as MessageSource;
}

export const messageSources: Record<string, MessageSource> = {
  recurly: toRegisteredSource(recurlyMessageSource),
  [RECURLY_RECONCILE_SOURCE]: toRegisteredSource(recurlyReconcileMessageSource),
  customerio: toRegisteredSource(customerioMessageSource),
  "sanity-article-status": toRegisteredSource(sanityArticleStatusMessageSource),
};
