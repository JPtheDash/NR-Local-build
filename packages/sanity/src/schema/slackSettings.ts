import { CommentIcon } from "@sanity/icons/Comment";
import { defineArrayMember, defineField, defineType } from "sanity";

import { ARTICLE_STAGE_SLUGS } from "../lib/workflow/article-workflow";

const STAGE_OPTIONS = [
  { title: "Any stage", value: "any" },
  { title: "Draft", value: ARTICLE_STAGE_SLUGS.draft },
  { title: "In Review", value: ARTICLE_STAGE_SLUGS.review },
  { title: "Proof", value: ARTICLE_STAGE_SLUGS.proof },
  { title: "Scheduled", value: ARTICLE_STAGE_SLUGS.scheduled },
  { title: "Final Production", value: ARTICLE_STAGE_SLUGS.finalProduction },
  { title: "Published", value: ARTICLE_STAGE_SLUGS.published },
];

const channelFields = [
  defineField({
    type: "string",
    name: "channelId",
    title: "Channel ID",
    description: "Slack channel ID (e.g. C0123ABCD), not the #name.",
    validation: (rule) => rule.required(),
  }),
  defineField({
    type: "string",
    name: "channelLabel",
    title: "Channel Name",
    description:
      "Human-readable name shown here in the Studio, e.g. #news-desk.",
  }),
];

export const slackSettings = defineType({
  type: "document",
  name: "slackSettings",
  title: "Slack Notifications",
  icon: CommentIcon,
  preview: {
    prepare() {
      return { title: "Slack Notifications" };
    },
  },
  fields: [
    defineField({
      type: "boolean",
      name: "enabled",
      title: "Enabled",
      description: "Master switch. When off, no Slack messages are sent.",
      initialValue: false,
    }),
    defineField({
      type: "string",
      name: "workspaceName",
      title: "Workspace Name",
      description: "For reference only — the workspace these channels live in.",
    }),
    defineField({
      type: "string",
      name: "messageUsername",
      title: "Message Sender Name",
      description: "Optional display name for posts, e.g. Editorial Bot.",
    }),
    defineField({
      type: "string",
      name: "messageIconEmoji",
      title: "Message Icon Emoji",
      description:
        "Optional emoji shorthand for the sender icon, e.g. :newspaper:.",
    }),
    defineField({
      type: "object",
      name: "defaultChannel",
      title: "Default Channel (firehose)",
      description:
        "Optional catch-all for status changes that match no route. Leave empty to stay quiet unless a route matches.",
      fields: channelFields,
    }),
    defineField({
      type: "array",
      name: "routes",
      title: "Routes",
      description:
        "Evaluated top to bottom; the first match wins. A muted match silences that combination instead of falling through.",
      of: [
        defineArrayMember({
          type: "object",
          name: "slackRoute",
          fields: [
            defineField({
              type: "string",
              name: "stage",
              title: "Stage",
              options: { list: STAGE_OPTIONS, layout: "dropdown" },
              initialValue: "any",
              validation: (rule) => rule.required(),
            }),
            defineField({
              type: "reference",
              name: "section",
              title: "Section",
              description: "Leave empty to match any section.",
              to: [{ type: "section" }],
            }),
            ...channelFields,
            defineField({
              type: "boolean",
              name: "muted",
              title: "Muted",
              description: "When on, a matching change is silenced (no post).",
              initialValue: false,
            }),
            defineField({
              type: "string",
              name: "note",
              title: "Note",
              description: "Optional reminder of what this route is for.",
            }),
          ],
          preview: {
            select: {
              stage: "stage",
              channelLabel: "channelLabel",
              channelId: "channelId",
              sectionTitle: "section.title",
              muted: "muted",
            },
            prepare({ stage, channelLabel, channelId, sectionTitle, muted }) {
              const section = sectionTitle ?? "any section";
              const target = channelLabel ?? channelId ?? "no channel";
              return {
                title: `${stage ?? "any"} · ${section}`,
                subtitle: muted ? `${target} (muted)` : target,
              };
            },
          },
        }),
      ],
    }),
  ],
});
