export const SECTION_HUB_LAYOUTS = [
  { title: "Default", value: "default" },
  { title: "Expandable Stories", value: "expandable" },
] as const;

export type SectionHubLayout = (typeof SECTION_HUB_LAYOUTS)[number]["value"];

export const isSectionHubLayout = (value: unknown): value is SectionHubLayout =>
  SECTION_HUB_LAYOUTS.some(({ value: v }) => v === value);

export const TOPIC_HUB_PRESENTATIONS = [
  { title: "Topic Hub (Default)", value: "default" },
  { title: "Section — Expandable Stories", value: "sectionExpandable" },
] as const;

export type TopicHubPresentation =
  (typeof TOPIC_HUB_PRESENTATIONS)[number]["value"];

export const isTopicHubPresentation = (
  value: unknown,
): value is TopicHubPresentation =>
  TOPIC_HUB_PRESENTATIONS.some(({ value: v }) => v === value);
