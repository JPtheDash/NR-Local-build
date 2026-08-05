import { defineArrayMember, defineField, defineType } from "sanity";

import { contentPackagePreviewConfig } from "../lib/content-package-preview";
import { internalLabelField } from "./internalLabel";

export const authorSocialFeedContentPackage = defineType({
  type: "object",
  name: "authorSocialFeedContentPackage",
  title: "Author Social Feed Package",
  description:
    "Embedded social posts. Defaults to the author's most recent X posts; add post URLs to curate instead.",
  preview: contentPackagePreviewConfig("Author Social Feed"),
  fields: [
    internalLabelField,
    defineField({
      type: "string",
      name: "sectionHeader",
      title: "Section Header",
      initialValue: "From Social",
    }),
    defineField({
      type: "array",
      name: "postUrls",
      title: "Post URLs",
      description:
        "Optional. Full URLs of posts to embed, in order. When empty the author's most recent X posts load automatically.",
      of: [defineArrayMember({ type: "url" })],
      validation: (rule) => rule.max(8),
    }),
  ],
});
