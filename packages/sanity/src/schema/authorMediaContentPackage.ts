import { defineArrayMember, defineField, defineType } from "sanity";

import { contentPackagePreviewConfig } from "../lib/content-package-preview";
import { internalLabelField } from "./internalLabel";

export const authorMediaContentPackage = defineType({
  type: "object",
  name: "authorMediaContentPackage",
  title: "Author Media Package",
  description:
    "Row of the author's video and podcast episodes. Empty slots fill with their most recent episodes.",
  preview: contentPackagePreviewConfig("Author Media"),
  fields: [
    internalLabelField,
    defineField({
      type: "string",
      name: "sectionHeader",
      title: "Section Header",
      description: 'Defaults to "More from <author first name>".',
    }),
    defineField({
      type: "string",
      name: "viewAllHref",
      title: "View All URL",
      description:
        "Optional. Overrides the \"View All\" link's default destination, the author's videos listing.",
    }),
    defineField({
      type: "array",
      name: "featuredEpisodes",
      title: "Featured Episodes",
      description:
        "Up to 4 video or podcast articles. Remaining slots fill with the author's most recent episodes.",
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
