import { z } from "zod";

const auditEntrySchema = z.object({
  statusSlug: z.string().nullish(),
  statusLabel: z.string().nullish(),
  completedBy: z.object({ userId: z.string().nullish() }).nullish(),
});

/**
 * Shape projected by the Sanity `article` webhook. The single webhook fires on
 * both status and assignment changes. `statuses` is the workflow plugin's audit
 * array; its latest entry carries the new stage's label and the acting user id.
 * The `assigned*` fields come from the `assignedTo` object (before/after) and
 * drive the assignee Slack DM.
 *
 * looseObject on purpose: the message-inbox dedupe id is a hash of the parsed
 * payload, so stripping unknown keys would collapse two distinct deliveries
 * that agree on only these fields. `_rev` is the intended discriminator —
 * add it to the Sanity webhook projection so repeat transitions never hash
 * identically.
 *
 * `sectionSlug`/`podcastSeriesSlug` are optional because the live Sanity
 * webhook projection (configured outside this repo) doesn't send them yet —
 * add `"sectionSlug": section->slug.current` and
 * `"podcastSeriesSlug": podcastSeries->slug.current` there to restore the
 * "View live" Slack link, which is otherwise omitted for lack of a URL.
 */
export const articleStatusWebhookSchema = z.looseObject({
  _rev: z.string().nullish(),
  documentId: z.string(),
  title: z.string().nullish(),
  slug: z.string().nullish(),
  articleType: z.string().nullish(),
  sectionId: z.string().nullish(),
  sectionTitle: z.string().nullish(),
  sectionSlug: z.string().nullish(),
  podcastSeriesSlug: z.string().nullish(),
  previousStatus: z.string().nullish(),
  newStatus: z.string().nullish(),
  scheduledPublishAt: z.string().nullish(),
  statuses: z.array(auditEntrySchema).nullish(),
  assignedUserId: z.string().nullish(),
  assignedByUserId: z.string().nullish(),
  previousAssignedUserId: z.string().nullish(),
});

export type ArticleStatusWebhookPayload = z.infer<
  typeof articleStatusWebhookSchema
>;
