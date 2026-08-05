import { defineArrayMember, defineField } from "sanity";
import type { FieldDefinition } from "sanity";

import { MediaDurationInput } from "../../components/media-duration-input";
import { featuredVideoRequiredError } from "./article-field-validation";
import {
  hiddenUnlessMediaArticle,
  hiddenUnlessPodcastArticle,
  hiddenUnlessVideoArticle,
} from "./article-field-visibility";
import { isPodcastArticle } from "./article-type-guards";

export const podcastSeriesArticleFields: FieldDefinition[] = [
  defineField({
    type: "number",
    name: "episodeNumber",
    title: "Episode Number",
    group: "media",
    hidden: hiddenUnlessPodcastArticle,
    validation: (rule) =>
      rule.custom((value, context) => {
        if (!isPodcastArticle(context.document)) {
          return true;
        }

        if (!value) {
          return true;
        }

        return Number.isInteger(value) && value > 0
          ? true
          : "Episode number must be a positive integer";
      }),
  }),
  defineField({
    type: "reference",
    name: "podcastSeries",
    title: "Podcast Series",
    group: "media",
    to: [{ type: "podcastSeries" }],
    hidden: hiddenUnlessPodcastArticle,
    validation: (rule) =>
      rule.custom((value, context) => {
        if (!isPodcastArticle(context.document)) {
          return true;
        }

        return value ? true : "Podcast series is required for podcast articles";
      }),
  }),
];

export const videoEmbedArticleField = defineField({
  type: "videoEmbed",
  name: "featuredVideo",
  title: "Featured Video",
  group: "media",
  hidden: hiddenUnlessVideoArticle,
  validation: (rule) =>
    rule.custom((value, context) =>
      featuredVideoRequiredError(context.document, value),
    ),
});

export const videoPresenterArticleField = defineField({
  type: "reference",
  name: "presenter",
  title: "Host / Presenter",
  group: "media",
  to: [{ type: "person" }],
  hidden: hiddenUnlessVideoArticle,
});

export const videoSeriesArticleField = defineField({
  type: "reference",
  name: "videoSeries",
  title: "Video Series",
  group: "media",
  description: "Leave empty for standalone videos.",
  to: [{ type: "videoSeries" }],
  hidden: hiddenUnlessVideoArticle,
});

export const sharedMediaArticleFields: FieldDefinition[] = [
  defineField({
    type: "string",
    name: "duration",
    title: "Duration",
    group: "media",
    description:
      'Runtime label, e.g. "11:30". Detected automatically from the audio file or video URL.',
    hidden: hiddenUnlessMediaArticle,
    components: { input: MediaDurationInput },
  }),
  defineField({
    type: "array",
    name: "guests",
    title: "Guest(s)",
    group: "media",
    of: [defineArrayMember({ type: "reference", to: [{ type: "person" }] })],
    hidden: hiddenUnlessMediaArticle,
  }),
  defineField({
    type: "array",
    name: "transcript",
    title: "Transcript",
    group: "media",
    of: [defineArrayMember({ type: "block" })],
    hidden: hiddenUnlessMediaArticle,
  }),
];
