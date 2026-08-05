import {
  eventEmail,
  unsubscribeWebhookEventSchema,
} from "@/lib/customerio/webhook-payload";
import { dbStore } from "@/lib/db/store";
import type { MessageSource } from "@/lib/message-inbox/sources";

type UnsubscribeMessage = { email: string };

/**
 * Write-back path for Customer.io email-link unsubscribes: without it, the
 * next full-state sync would re-assert `newsletter_x = true`. Per-newsletter
 * unsubscribe mapping awaits campaign configuration, so this tombstones
 * every subscription for the address — the safe direction for the guarantee.
 */
export const customerioMessageSource: MessageSource<UnsubscribeMessage> = {
  parse: (payload) => {
    const parsed = unsubscribeWebhookEventSchema.safeParse(payload);
    if (!parsed.success || parsed.data.metric !== "unsubscribed") {
      return null;
    }
    const email = eventEmail(parsed.data);
    return email == null ? null : { email };
  },
  process: async ({ email }) => {
    const subscriptions =
      await dbStore.newsletterSubscriptions.listByEmail(email);
    const activeSubscriptions = subscriptions.filter((row) => row.subscribed);
    for (const subscription of activeSubscriptions) {
      await dbStore.newsletterSubscriptions.unsubscribeFromWebhook({
        email,
        newsletterId: subscription.newsletterId,
      });
    }
    return { outcome: "done" };
  },
};
