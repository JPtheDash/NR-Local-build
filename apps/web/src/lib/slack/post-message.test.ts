import { afterEach, describe, expect, it, vi } from "vitest";

import { postSlackMessage } from "@/lib/slack/post-message";

const message = { text: "hi", blocks: [{ type: "section" }] };

afterEach(() => {
  vi.restoreAllMocks();
});

describe("postSlackMessage", () => {
  it("posts to chat.postMessage with the bot token and channel", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(Response.json({ ok: true }, { status: 200 }));

    const ok = await postSlackMessage("C123", message, { botToken: "xoxb-1" });

    expect(ok).toBe(true);
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe("https://slack.com/api/chat.postMessage");
    expect((init?.headers as Record<string, string>).Authorization).toBe(
      "Bearer xoxb-1",
    );
    const body = JSON.parse(init?.body as string) as {
      channel: string;
      text: string;
    };
    expect(body.channel).toBe("C123");
    expect(body.text).toBe("hi");
  });

  it("includes username and icon_emoji when provided", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(Response.json({ ok: true }, { status: 200 }));

    await postSlackMessage("C123", message, {
      botToken: "xoxb-1",
      username: "Editorial Bot",
      iconEmoji: ":newspaper:",
    });

    const body = JSON.parse(fetchSpy.mock.calls[0][1]?.body as string) as {
      username: string;
      icon_emoji: string;
    };
    expect(body.username).toBe("Editorial Bot");
    expect(body.icon_emoji).toBe(":newspaper:");
  });

  it("returns false when Slack responds with ok:false", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json(
        { ok: false, error: "channel_not_found" },
        {
          status: 200,
        },
      ),
    );

    const ok = await postSlackMessage("C123", message, { botToken: "xoxb-1" });

    expect(ok).toBe(false);
  });

  it("returns false when the request throws", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("network"));

    const ok = await postSlackMessage("C123", message, { botToken: "xoxb-1" });

    expect(ok).toBe(false);
  });
});
