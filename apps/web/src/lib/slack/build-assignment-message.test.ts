import { describe, expect, it } from "vitest";

import { buildAssignmentMessage } from "@/lib/slack/build-assignment-message";

const STUDIO_URL =
  "https://www.example.com/studio/intent/edit/id=abc123;type=article";

describe("buildAssignmentMessage", () => {
  it("includes the title, an assigned-by context, and the studio link", () => {
    const message = buildAssignmentMessage(
      { title: "Why the West Won", assignerName: "Jane Smith" },
      STUDIO_URL,
    );

    expect(message.text).toBe(`You've been assigned "Why the West Won"`);
    expect(message.blocks).toEqual([
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: "📌 *You've been assigned an article*\n*Why the West Won*",
        },
      },
      {
        type: "context",
        elements: [{ type: "mrkdwn", text: "Assigned by: Jane Smith" }],
      },
      {
        type: "section",
        text: { type: "mrkdwn", text: `<${STUDIO_URL}|Open in Studio>` },
      },
    ]);
  });

  it("omits the context block when the assigner name is unavailable", () => {
    const message = buildAssignmentMessage(
      { title: "Untitled article", assignerName: null },
      STUDIO_URL,
    );

    expect(message.blocks).toHaveLength(2);
    expect(message.blocks).not.toContainEqual(
      expect.objectContaining({ type: "context" }),
    );
  });
});
