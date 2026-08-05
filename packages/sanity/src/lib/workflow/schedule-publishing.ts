import type { SanityClient } from "sanity";

import { SANITY_SCHEDULING_API_VERSION } from "../sanity-api-version";
import { ARTICLE_STAGE_SLUGS } from "./article-workflow";

type ScheduleState = "succeeded" | "scheduled" | "cancelled";

type Schedule = {
  id: string;
  state: ScheduleState;
};

export type CreateSchedulePayload = {
  documents: { documentId: string }[];
  name: string;
  executeAt: string;
};

// Builds the create-schedule request body. `documentId` is the published id; the
// schedule publishes whatever draft exists for it when it executes.
export const buildCreateSchedulePayload = (
  documentId: string,
  executeAt: string,
  title: string,
): CreateSchedulePayload => ({
  documents: [{ documentId }],
  name: `Publish: ${title}`,
  executeAt,
});

// Any move out of Ready for Final Production — back to an earlier stage, or
// forward to an immediate publish — invalidates the pending scheduled publish.
export const shouldCancelOnLeave = (
  fromSlug: string | null | undefined,
  targetSlug: string,
): boolean =>
  fromSlug === ARTICLE_STAGE_SLUGS.finalProduction &&
  targetSlug !== ARTICLE_STAGE_SLUGS.finalProduction;

const schedulingClient = (client: SanityClient): SanityClient =>
  client.withConfig({ apiVersion: SANITY_SCHEDULING_API_VERSION });

const schedulesPath = (client: SanityClient): string => {
  const { projectId, dataset } = client.config();
  return `/schedules/${projectId}/${dataset}`;
};

const listScheduledSchedules = async (
  client: SanityClient,
  documentId: string,
): Promise<Schedule[]> => {
  const response = await schedulingClient(client).request<{
    schedules?: Schedule[];
  }>({
    method: "GET",
    uri: schedulesPath(client),
    query: { documentIds: documentId, state: "scheduled" },
  });
  return response.schedules ?? [];
};

const cancelSchedule = (
  client: SanityClient,
  scheduleId: string,
): Promise<unknown> =>
  schedulingClient(client).request({
    method: "PATCH",
    uri: `${schedulesPath(client)}/${scheduleId}`,
    body: { state: "cancelled" },
  });

// Cancels every pending (state `scheduled`) publish schedule for the document.
export const cancelPublishSchedules = async (
  client: SanityClient,
  documentId: string,
): Promise<void> => {
  const schedules = await listScheduledSchedules(client, documentId);
  await Promise.all(
    schedules.map((schedule) => cancelSchedule(client, schedule.id)),
  );
};

// Cancels any existing pending schedule, then creates a fresh one, so the
// document ends up with exactly one scheduled publish at the planned time.
export const schedulePublish = async (
  client: SanityClient,
  documentId: string,
  executeAt: string,
  title: string,
): Promise<void> => {
  await cancelPublishSchedules(client, documentId);
  await schedulingClient(client).request({
    method: "POST",
    uri: schedulesPath(client),
    body: buildCreateSchedulePayload(documentId, executeAt, title),
  });
};

export type ScheduleTransition = {
  documentId: string;
  title: string;
  fromSlug: string | null;
  targetSlug: string;
  scheduledPublishAt: string | null;
};

// Single entry point both surfaces call after a successful stage change: schedule
// the publish when entering Ready for Final Production with a publish date set,
// or cancel the pending schedule when leaving that stage.
export const applyScheduleForTransition = async (
  client: SanityClient,
  {
    documentId,
    title,
    fromSlug,
    targetSlug,
    scheduledPublishAt,
  }: ScheduleTransition,
): Promise<void> => {
  if (shouldCancelOnLeave(fromSlug, targetSlug)) {
    await cancelPublishSchedules(client, documentId);
    return;
  }
  if (
    scheduledPublishAt &&
    targetSlug === ARTICLE_STAGE_SLUGS.finalProduction
  ) {
    await schedulePublish(client, documentId, scheduledPublishAt, title);
  }
};
