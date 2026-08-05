import type {
  MessageProcessResult,
  MessageSource,
} from "@/lib/message-inbox/sources";
import {
  handleRecurlyWebhook,
  recurlyWebhookPayloadSchema,
} from "@/lib/recurly/webhook-handler";
import type { RecurlyWebhookPayload } from "@/lib/recurly/webhook-handler";

export const recurlyMessageSource: MessageSource<RecurlyWebhookPayload> = {
  parse: (payload) => {
    const parsed = recurlyWebhookPayloadSchema.safeParse(payload);
    return parsed.success ? parsed.data : null;
  },
  process: async (payload): Promise<MessageProcessResult> => {
    const result = await handleRecurlyWebhook(payload);
    if (result.status === "ok" || result.status === "ignored") {
      return { outcome: "done" };
    }
    return { outcome: "retry", reason: result.status };
  },
};
