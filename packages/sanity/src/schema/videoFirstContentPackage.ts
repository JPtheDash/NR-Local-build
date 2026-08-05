import { defineArrayMember, defineField, defineType } from "sanity";

import { contentPackagePreviewConfig } from "../lib/content-package-preview";
import { internalLabelField } from "./internalLabel";

export const videoFirstContentPackage = defineType({
  type: "object",
  name: "videoFirstContentPackage",
  title: "Video First Content Package",
  description:
    "Series tabs with the latest episodes of each series. Episodes are the video and podcast articles that reference a series.",
  preview: contentPackagePreviewConfig("Video First Package"),
  fields: [
    internalLabelField,
    defineField({
      type: "string",
      name: "sectionHeader",
      title: "Section Header",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "string",
      name: "viewAllHref",
      title: "View All URL",
      description:
        'Destination of the "View All" link in the header. The link is hidden when empty.',
    }),
    defineField({
      type: "array",
      name: "series",
      title: "Series",
      description:
        "One tab per series, shown after the automatic All tab. Each tab displays that series' most recent episodes.",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "podcastSeries" }, { type: "videoSeries" }],
        }),
      ],
      validation: (rule) => rule.required().min(1).unique(),
    }),
    defineField({
      type: "reference",
      name: "allTabHeroEpisode",
      title: "All Tab Hero Override",
      description:
        "Optional. Featured as the All tab's hero instead of the most recent episode.",
      to: [{ type: "article" }],
      options: {
        filter: 'articleType in ["video", "podcast"]',
      },
    }),
    defineField({
      type: "array",
      name: "allTabEpisodes",
      title: "All Tab Episodes Override",
      description:
        "Optional. Shown as the All tab's episode row instead of the most recent episodes.",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "article" }],
          options: {
            filter: 'articleType in ["video", "podcast"]',
          },
        }),
      ],
      validation: (rule) => rule.max(4).unique(),
    }),
  ],
});
