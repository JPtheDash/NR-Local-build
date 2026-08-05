import { MicrophoneIcon } from "@sanity/icons/Microphone";
import {
  SUPPORTED_PODCAST_PLATFORMS,
  SUPPORTED_VIDEO_PLATFORMS,
  supportedPlatformsDescription,
  validateSupportedPlatformUrl,
} from "@nr/shared/supported-platforms";
import { defineField, defineType } from "sanity";

import { sharedSeriesFields } from "../lib/series/shared-series-fields";
import { seriesDocumentPreview } from "../lib/series/series-document-preview";

export const podcastSeries = defineType({
  type: "document",
  name: "podcastSeries",
  title: "Podcast Series",
  icon: MicrophoneIcon,
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "distribution", title: "Distribution" },
    { name: "associatedTaxonomy", title: "Associated Taxonomy" },
  ],
  preview: seriesDocumentPreview,
  fields: [
    ...sharedSeriesFields,
    defineField({
      type: "url",
      name: "rssFeedUrl",
      title: "RSS Feed URL",
      group: "distribution",
      description: supportedPlatformsDescription(SUPPORTED_PODCAST_PLATFORMS),
      validation: (rule) =>
        rule.custom((value) =>
          validateSupportedPlatformUrl(value, SUPPORTED_PODCAST_PLATFORMS),
        ),
    }),
    defineField({
      type: "url",
      name: "applePodcastsUrl",
      title: "Apple Podcasts URL",
      group: "distribution",
    }),
    defineField({
      type: "url",
      name: "spotifyUrl",
      title: "Spotify URL",
      group: "distribution",
    }),
    defineField({
      type: "url",
      name: "videoUrl",
      title: "Video URL",
      group: "distribution",
      description: supportedPlatformsDescription(SUPPORTED_VIDEO_PLATFORMS),
      validation: (rule) =>
        rule.custom((value) =>
          validateSupportedPlatformUrl(value, SUPPORTED_VIDEO_PLATFORMS),
        ),
    }),
  ],
});
