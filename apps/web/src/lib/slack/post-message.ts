import { z } from "zod";

const CHAT_POST_MESSAGE_URL = "https://slack.com/api/chat.postMessage";

const responseSchema = z.object({
  ok: z.boolean().optional(),
  error: z.string().optional(),
});

type SlackMessage = {
  text: string;
  blocks: unknown[];
};

type PostOptions = {
  botToken: string;
  username?: string | null;
  iconEmoji?: string | null;
};

/**
 * Posts a message to a channel via chat.postMessage. Best-effort: any transport
 * or Slack-side error is logged and surfaced as `false` rather than thrown, so a
 * downstream Slack problem never fails the webhook request.
 */
export const postSlackMessage = async (
  channelId: string,
  message: SlackMessage,
  { botToken, username, iconEmoji }: PostOptions,
): Promise<boolean> => {
  try {
    const response = await fetch(CHAT_POST_MESSAGE_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${botToken}`,
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({
        channel: channelId,
        text: message.text,
        blocks: message.blocks,
        ...(username ? { username } : {}),
        ...(iconEmoji ? { icon_emoji: iconEmoji } : {}),
      }),
    });

    const data = responseSchema.safeParse(await response.json());
    if (!data.success || !data.data.ok) {
      // eslint-disable-next-line no-console -- best-effort delivery: log the Slack failure server-side instead of throwing
      console.error("Slack chat.postMessage failed", {
        error: data.success ? data.data.error : "unparseable response",
      });
      return false;
    }
    return true;
  } catch (error) {
    // eslint-disable-next-line no-console -- best-effort delivery: log the transport error server-side instead of throwing
    console.error("Slack chat.postMessage threw", { error });
    return false;
  }
};
