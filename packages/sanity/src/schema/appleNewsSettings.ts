import { MobileDeviceIcon } from "@sanity/icons/MobileDevice";
import { defineArrayMember, defineField, defineType } from "sanity";

import { ARTICLE_TYPES } from "../lib/article/article-type";

const AUTOMATION_FIELD_OPTIONS = [
  {
    title: "Custom Metadata: contentGenerationType",
    value: "contentGenerationType",
  },
  { title: "Headline: Prepend Text", value: "headline.prepend" },
  { title: "Metadata: Hidden (isHidden)", value: "isHidden" },
  { title: "Metadata: Paid (isPaid)", value: "isPaid" },
  { title: "Metadata: Preview (isPreview)", value: "isPreview" },
  { title: "Metadata: Sponsored (isSponsored)", value: "isSponsored" },
  { title: "Title: Prepend Text", value: "title.prepend" },
  { title: "Sections (links.sections)", value: "links.sections" },
  { title: "Slug Text (slug.#text#)", value: "slug.#text#" },
  { title: "Theme", value: "theme" },
];

const COMPONENT_ALERT_OPTIONS = [
  { title: "None", value: "none" },
  { title: "Warn — publish and flag unsupported components", value: "warn" },
  {
    title: "Fail — refuse to publish with unsupported components",
    value: "fail",
  },
];

export const appleNewsSettings = defineType({
  type: "document",
  name: "appleNewsSettings",
  title: "Apple News Settings",
  icon: MobileDeviceIcon,
  description:
    "Site-wide Apple News publishing behavior. API credentials (channel ID, key, and secret) intentionally live in server environment variables, not in this document.",
  preview: {
    prepare: () => ({ title: "Apple News Settings" }),
  },
  fieldsets: [
    {
      name: "automaticPublishing",
      title: "Automatic Publishing",
      options: { collapsible: true, collapsed: false },
    },
    {
      name: "imageSettings",
      title: "Image Settings",
      options: { collapsible: true, collapsed: false },
    },
    {
      name: "coverMedia",
      title: "Cover Media",
      options: { collapsible: true, collapsed: false },
    },
    {
      name: "formatSettings",
      title: "Format Settings",
      options: { collapsible: true, collapsed: false },
    },
    {
      name: "alerts",
      title: "Alerts",
      options: { collapsible: true, collapsed: false },
    },
  ],
  fields: [
    defineField({
      type: "boolean",
      name: "autoPublish",
      title: "Automatically Publish",
      fieldset: "automaticPublishing",
      description:
        "Automatically publish to Apple News when an article is published.",
      initialValue: true,
    }),
    defineField({
      type: "boolean",
      name: "autoUpdate",
      title: "Automatically Update",
      fieldset: "automaticPublishing",
      description:
        "Automatically update the Apple News article when a published article changes.",
      initialValue: true,
    }),
    defineField({
      type: "boolean",
      name: "autoDeleteOnUnpublish",
      title: "Automatically Delete on Unpublish",
      fieldset: "automaticPublishing",
      description:
        "Automatically delete the Apple News article when an article is unpublished.",
      initialValue: true,
    }),
    defineField({
      type: "boolean",
      name: "autoDeleteOnDelete",
      title: "Automatically Delete on Delete",
      fieldset: "automaticPublishing",
      description:
        "Automatically delete the Apple News article when an article is deleted.",
      initialValue: true,
    }),
    defineField({
      type: "array",
      name: "skipAutoPublishTopics",
      title: "Skip Auto-Publish Topics",
      fieldset: "automaticPublishing",
      description:
        "Skip auto-publishing for articles with any of these topics.",
      of: [defineArrayMember({ type: "reference", to: [{ type: "topic" }] })],
    }),
    defineField({
      type: "array",
      name: "autoPublishSections",
      title: "Include Sections",
      fieldset: "automaticPublishing",
      description:
        "Only auto-publish articles in one of these sections. Leave empty to include every section.",
      of: [defineArrayMember({ type: "reference", to: [{ type: "section" }] })],
    }),
    defineField({
      type: "array",
      name: "autoPublishArticleTypes",
      title: "Include Article Types",
      fieldset: "automaticPublishing",
      description:
        "Only auto-publish articles with one of these article types. Leave empty to include every type.",
      of: [defineArrayMember({ type: "string" })],
      options: {
        list: ARTICLE_TYPES.map(({ title, value }) => ({ title, value })),
      },
      initialValue: ["article"],
    }),
    defineField({
      type: "reference",
      name: "activeTheme",
      title: "Active Theme",
      description: "The Apple News theme used when publishing articles.",
      to: [{ type: "appleNewsTheme" }],
    }),
    defineField({
      type: "string",
      name: "componentAlerts",
      title: "Component Alerts",
      fieldset: "alerts",
      description:
        "What to do when an article contains components Apple News does not support.",
      options: { list: COMPONENT_ALERT_OPTIONS, layout: "radio" },
      initialValue: "none",
    }),
    defineField({
      type: "boolean",
      name: "useRemoteImages",
      title: "Use Remote Images",
      fieldset: "imageSettings",
      description:
        "Reference images by URL instead of bundling them with the article.",
      initialValue: true,
    }),
    defineField({
      type: "boolean",
      name: "fullBleedImages",
      title: "Full-Bleed Images",
      fieldset: "imageSettings",
      description:
        "Display centered images edge-to-edge instead of within the content column.",
      initialValue: false,
    }),
    defineField({
      type: "boolean",
      name: "deduplicateCoverMedia",
      title: "Deduplicate Cover Media",
      fieldset: "coverMedia",
      description:
        "When the cover image or video also appears in the article body, remove it from the body.",
      initialValue: false,
    }),
    defineField({
      type: "boolean",
      name: "htmlSupport",
      title: "HTML Support",
      fieldset: "formatSettings",
      description:
        "Publish text components in HTML format. When off, text components use Markdown.",
      initialValue: true,
    }),
    defineField({
      type: "number",
      name: "inArticlePosition",
      title: "In Article Module Position",
      fieldset: "formatSettings",
      description:
        "Index of the body component before which the In Article module is inserted.",
      initialValue: 3,
      validation: (rule) => rule.integer().min(3).max(99),
    }),
    defineField({
      type: "array",
      name: "automationRules",
      title: "Automation Rules",
      description:
        "Rules that set Apple News fields based on an article's topic or section. Every matching rule is applied in order, so when several rules target the same field, the last match wins.",
      of: [
        defineArrayMember({
          type: "object",
          name: "automationRule",
          title: "Automation Rule",
          fields: [
            defineField({
              type: "string",
              name: "field",
              title: "Field",
              description: "The Apple News field this rule sets.",
              options: { list: AUTOMATION_FIELD_OPTIONS, layout: "dropdown" },
              validation: (rule) => rule.required(),
            }),
            defineField({
              type: "reference",
              name: "matchTopic",
              title: "Match Topic",
              description:
                "Apply this rule to articles with this topic. Set a topic or a section, not both.",
              to: [{ type: "topic" }],
            }),
            defineField({
              type: "reference",
              name: "matchSection",
              title: "Match Section",
              description: "Apply this rule to articles in this section.",
              to: [{ type: "section" }],
            }),
            defineField({
              type: "string",
              name: "value",
              title: "Value",
              description:
                "The value to set on the field when the rule matches.",
              validation: (rule) => rule.required(),
            }),
          ],
          validation: (rule) =>
            rule.custom(
              // eslint-disable-next-line sonarjs/function-return-type
              (value?: { matchTopic?: unknown; matchSection?: unknown }) => {
                if (value?.matchTopic && value.matchSection) {
                  return "Choose either a topic or a section to match, not both.";
                }
                if (!value?.matchTopic && !value?.matchSection) {
                  return "Choose a topic or a section to match.";
                }
                return true;
              },
            ),
          preview: {
            select: {
              field: "field",
              value: "value",
              topicTitle: "matchTopic.title",
              sectionTitle: "matchSection.title",
            },
            prepare({ field, value, topicTitle, sectionTitle }) {
              const match = topicTitle
                ? `Topic: ${topicTitle}`
                : // eslint-disable-next-line sonarjs/no-nested-conditional
                  sectionTitle
                  ? `Section: ${sectionTitle}`
                  : "No match set";
              return {
                title: `${field ?? "No field"} = ${value ?? ""}`,
                subtitle: match,
              };
            },
          },
        }),
      ],
    }),
  ],
});
