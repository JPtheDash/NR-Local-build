type AssignmentMessageInput = {
  title: string;
  assignerName: string | null;
};

type SlackMessage = {
  text: string;
  blocks: unknown[];
};

const contextElement = (text: string) => ({ type: "mrkdwn", text });

export const buildAssignmentMessage = (
  { title, assignerName }: AssignmentMessageInput,
  studioUrl: string,
): SlackMessage => {
  const text = `You've been assigned "${title}"`;

  const blocks: unknown[] = [
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: `📌 *You've been assigned an article*\n*${title}*`,
      },
    },
    // Slack rejects a context block with zero elements, so only add it when the
    // assigner's name resolved.
    ...(assignerName
      ? [
          {
            type: "context",
            elements: [contextElement(`Assigned by: ${assignerName}`)],
          },
        ]
      : []),
    {
      type: "section",
      text: { type: "mrkdwn", text: `<${studioUrl}|Open in Studio>` },
    },
  ];

  return { text, blocks };
};
