import { z } from "zod";

// Reporting-webhook envelope. `metric: "unsubscribed"` fires for both email
// unsubscribe links and person-level suppression; the person is identified by
// email — exactly our table key.
export const unsubscribeWebhookEventSchema = z.object({
  event_id: z.string().optional(),
  metric: z.string(),
  data: z
    .object({
      email_address: z.string().optional(),
      identifiers: z.object({ email: z.string().optional() }).optional(),
    })
    .loose(),
});

export type UnsubscribeWebhookEvent = z.infer<
  typeof unsubscribeWebhookEventSchema
>;

export function eventEmail(event: UnsubscribeWebhookEvent): string | null {
  return event.data.email_address ?? event.data.identifiers?.email ?? null;
}
