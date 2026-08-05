import { MicrophoneIcon } from "@sanity/icons/Microphone";
import { defineField, defineType } from "sanity";

import { isPodcastArticle } from "../lib/article/article-type-guards";

const SIMPLECAST_EPISODE_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const validateSimplecastEpisodeId = (
  value: unknown,
  document: unknown,
): true | string => {
  if (!isPodcastArticle(document)) {
    return true;
  }

  if (typeof value !== "string" || value.length === 0) {
    return "Simplecast Episode ID is required";
  }

  return SIMPLECAST_EPISODE_ID_PATTERN.test(value)
    ? true
    : "Must be a valid GUID";
};

const validateSimplecastMp3Url = (
  value: unknown,
  document: unknown,
): true | string => {
  if (!isPodcastArticle(document)) {
    return true;
  }

  if (typeof value !== "string" || value.length === 0) {
    return "Simplecast MP3 URL is required";
  }

  try {
    const url = new URL(value);
    return url.protocol === "https:" ? true : "Must be a valid HTTPS URL";
  } catch {
    return "Must be a valid HTTPS URL";
  }
};

export const simplecastPodcast = defineType({
  type: "object",
  name: "simplecastPodcast",
  title: "Simplecast Podcast",
  icon: MicrophoneIcon,
  fields: [
    defineField({
      type: "string",
      name: "simplecastEpisodeId",
      title: "Simplecast Episode ID",
      validation: (rule) =>
        rule.custom((value, context) =>
          validateSimplecastEpisodeId(value, context.document),
        ),
    }),
    defineField({
      type: "url",
      name: "simplecastMp3Url",
      title: "Simplecast MP3 URL",
      validation: (rule) =>
        rule.custom((value, context) =>
          validateSimplecastMp3Url(value, context.document),
        ),
    }),
  ],
});
