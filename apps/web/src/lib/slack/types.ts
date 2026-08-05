/** Non-secret routing config edited in the Sanity `slackSettings` singleton. */
export type SlackChannel = {
  channelId: string;
  channelLabel?: string | null;
};

export type SlackRoute = {
  stage: string;
  sectionId?: string | null;
  channelId?: string | null;
  channelLabel?: string | null;
  muted?: boolean | null;
  note?: string | null;
};

export type SlackSettings = {
  enabled?: boolean | null;
  workspaceName?: string | null;
  messageUsername?: string | null;
  messageIconEmoji?: string | null;
  defaultChannel?: SlackChannel | null;
  routes?: SlackRoute[] | null;
};

/** Wildcard stage value: a route with this stage matches any status. */
export const ANY_STAGE = "any";

/** A status transition, normalized from the Sanity webhook payload. */
export type ArticleStatusEvent = {
  articleId: string;
  title: string;
  slug: string | null;
  articleType: string | null;
  sectionId: string | null;
  sectionTitle: string | null;
  previousStatus: string | null;
  previousStatusLabel: string | null;
  newStatus: string;
  newStatusLabel: string;
  scheduledPublishAt: string | null;
  editorName: string | null;
};
