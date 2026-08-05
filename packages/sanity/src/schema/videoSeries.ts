import { PlayIcon } from "@sanity/icons/Play";
import {
  SUPPORTED_VIDEO_PLATFORMS,
  supportedPlatformsDescription,
  validateSupportedPlatformUrl,
} from "@nr/shared/supported-platforms";
import { defineField, defineType } from "sanity";

import { sharedSeriesFields } from "../lib/series/shared-series-fields";
import { seriesDocumentPreview } from "../lib/series/series-document-preview";

export const videoSeries = defineType({
  type: "document",
  name: "videoSeries",
  title: "Video Series",
  icon: PlayIcon,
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
      name: "youtubePlaylistUrl",
      title: "YouTube Playlist URL",
      group: "distribution",
      description: supportedPlatformsDescription(SUPPORTED_VIDEO_PLATFORMS),
      validation: (rule) =>
        rule.custom((value) =>
          validateSupportedPlatformUrl(value, SUPPORTED_VIDEO_PLATFORMS),
        ),
    }),
  ],
});
