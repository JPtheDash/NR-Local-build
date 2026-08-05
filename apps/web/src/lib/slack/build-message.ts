import type { ArticleStatusEvent } from "@/lib/slack/types";

type ArticleLinks = {
  studioUrl: string;
  liveUrl: string | null;
};

type SlackMessage = {
  text: string;
  blocks: unknown[];
};

const formatScheduledDate = (iso: string): string => {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return iso;
  }
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/New_York",
  }).format(parsed);
};

const contextElement = (text: string) => ({ type: "mrkdwn", text });

export const buildArticleStatusMessage = (
  event: ArticleStatusEvent,
  links: ArticleLinks,
): SlackMessage => {
  const text = `${event.title} — moved to ${event.newStatusLabel}`;

  const contextParts: string[] = [];
  if (event.previousStatusLabel) {
    contextParts.push(`${event.previousStatusLabel} → ${event.newStatusLabel}`);
  }
  if (event.sectionTitle) {
    contextParts.push(`Section: ${event.sectionTitle}`);
  }
  if (event.articleType) {
    contextParts.push(`Type: ${event.articleType}`);
  }
  if (event.editorName) {
    contextParts.push(`Moved by: ${event.editorName}`);
  }
  if (event.scheduledPublishAt) {
    contextParts.push(
      `Scheduled: ${formatScheduledDate(event.scheduledPublishAt)}`,
    );
  }

  const linkParts = [`<${links.studioUrl}|Open in Studio>`];
  if (links.liveUrl) {
    linkParts.push(`<${links.liveUrl}|View live>`);
  }

  const blocks: unknown[] = [
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: `📝 *${event.title}* — moved to *${event.newStatusLabel}*`,
      },
    },
    // Slack rejects a context block with zero elements, so only add it when
    // at least one context field is present.
    ...(contextParts.length > 0
      ? [{ type: "context", elements: contextParts.map(contextElement) }]
      : []),
    {
      type: "section",
      text: { type: "mrkdwn", text: linkParts.join("  ·  ") },
    },
  ];

  return { text, blocks };
};
