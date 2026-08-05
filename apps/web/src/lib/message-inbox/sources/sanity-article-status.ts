import type { SLACK_SETTINGS_QUERY_RESULT } from "@nr/sanity/types";

import { env } from "@/env";
import type {
  MessageProcessResult,
  MessageSource,
} from "@/lib/message-inbox/sources";
import { getAssigneeSlack } from "@/lib/slack/assignee-query";
import { buildAssignmentMessage } from "@/lib/slack/build-assignment-message";
import { buildArticleLinks } from "@/lib/slack/build-links";
import { buildArticleStatusMessage } from "@/lib/slack/build-message";
import { normalizeAssignmentEvent } from "@/lib/slack/normalize-assignment";
import { normalizeArticleStatusEvent } from "@/lib/slack/normalize-event";
import type { NormalizedArticleStatus } from "@/lib/slack/normalize-event";
import { postSlackMessage } from "@/lib/slack/post-message";
import { resolveEditorName } from "@/lib/slack/resolve-editor-name";
import { resolveSlackRoute } from "@/lib/slack/resolve-route";
import { getSlackSettings } from "@/lib/slack/settings-query";
import type { SlackChannel, SlackRoute } from "@/lib/slack/types";
import type { ArticleStatusWebhookPayload } from "@/lib/slack/webhook-payload";
import { articleStatusWebhookSchema } from "@/lib/slack/webhook-payload";

type PostIdentity = {
  botToken: string;
  username?: string | null;
  iconEmoji?: string | null;
};

const studioUrlFor = (articleId: string, siteUrl: string): string =>
  `${siteUrl.replace(/\/$/, "")}/studio/intent/edit/id=${articleId};type=article`;

const toRouteConfig = (
  settings: NonNullable<SLACK_SETTINGS_QUERY_RESULT>,
): { routes: SlackRoute[]; defaultChannel: SlackChannel | null } => ({
  routes: (settings.routes ?? []).flatMap((route) =>
    route.stage
      ? [
          {
            stage: route.stage,
            sectionId: route.sectionId,
            channelId: route.channelId,
            muted: route.muted,
          },
        ]
      : [],
  ),
  defaultChannel: settings.defaultChannel?.channelId
    ? { channelId: settings.defaultChannel.channelId }
    : null,
});

const composeMessage = (
  event: NormalizedArticleStatus,
  editorName: string | null,
  siteUrl: string,
) => {
  const links = buildArticleLinks(
    {
      articleId: event.articleId,
      slug: event.slug,
      articleType: event.articleType,
      sectionSlug: event.sectionSlug,
      podcastSeriesSlug: event.podcastSeriesSlug,
      newStatus: event.newStatus,
    },
    siteUrl,
  );
  return buildArticleStatusMessage(
    {
      articleId: event.articleId,
      title: event.title,
      slug: event.slug,
      articleType: event.articleType,
      sectionId: event.sectionId,
      sectionTitle: event.sectionTitle,
      previousStatus: event.previousStatus,
      previousStatusLabel: event.previousStatusLabel,
      newStatus: event.newStatus,
      newStatusLabel: event.newStatusLabel,
      scheduledPublishAt: event.scheduledPublishAt,
      editorName,
    },
    links,
  );
};

// Posts the status-change channel message. Returns null when the event carries
// no actionable status transition or no channel resolves.
const notifyStatusChange = async (
  payload: ArticleStatusWebhookPayload,
  settings: NonNullable<SLACK_SETTINGS_QUERY_RESULT>,
  identity: PostIdentity,
  siteUrl: string,
): Promise<boolean | null> => {
  const normalized = normalizeArticleStatusEvent(payload);
  if (!normalized) {
    return null;
  }
  const { routes, defaultChannel } = toRouteConfig(settings);
  const channelId = resolveSlackRoute(routes, defaultChannel, {
    newStatus: normalized.newStatus,
    sectionId: normalized.sectionId,
  });
  if (!channelId) {
    return null;
  }
  const editorName = await resolveEditorName(normalized.editorUserId);
  const message = composeMessage(normalized, editorName, siteUrl);
  return postSlackMessage(channelId, message, identity);
};

// DMs the newly assigned user. Returns null when the event is not a real
// assignment change or the assignee has no Slack member id on file.
const notifyAssignment = async (
  payload: ArticleStatusWebhookPayload,
  identity: PostIdentity,
  siteUrl: string,
): Promise<boolean | null> => {
  const normalized = normalizeAssignmentEvent(payload);
  if (!normalized) {
    return null;
  }
  const assignee = await getAssigneeSlack(normalized.assignedUserId);
  if (!assignee?.slackHandle) {
    return null;
  }
  const assignerName = await resolveEditorName(normalized.assignedByUserId);
  const message = buildAssignmentMessage(
    { title: normalized.title, assignerName },
    studioUrlFor(normalized.articleId, siteUrl),
  );
  return postSlackMessage(assignee.slackHandle, message, identity);
};

export const sanityArticleStatusMessageSource: MessageSource<ArticleStatusWebhookPayload> =
  {
    parse: (payload) => {
      const parsed = articleStatusWebhookSchema.safeParse(payload);
      return parsed.success ? parsed.data : null;
    },
    process: async (payload): Promise<MessageProcessResult> => {
      const botToken = env.SLACK_BOT_TOKEN;
      const settings = botToken ? await getSlackSettings() : null;
      if (!botToken || !settings?.enabled) {
        return { outcome: "done" };
      }

      const identity: PostIdentity = {
        botToken,
        username: settings.messageUsername,
        iconEmoji: settings.messageIconEmoji,
      };
      const siteUrl = env.NEXT_PUBLIC_SITE_URL ?? "";

      await Promise.all([
        notifyStatusChange(payload, settings, identity, siteUrl),
        notifyAssignment(payload, identity, siteUrl),
      ]);

      return { outcome: "done" };
    },
    maxAttempts: 3,
  };
