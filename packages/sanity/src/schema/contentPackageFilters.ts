import { defineArrayMember, defineField, defineType } from "sanity";

import { SharedTagsInput } from "../components/shared-tags-input";

export const contentPackageFilters = defineType({
  type: "object",
  name: "contentPackageFilters",
  title: "Filters",
  options: {
    collapsible: true,
    collapsed: true,
  },
  fields: [
    defineField({
      type: "array",
      name: "sections",
      title: "Section",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "section" }],
          options: {
            disableNew: true,
          },
        }),
      ],
    }),
    defineField({
      type: "tags",
      name: "taxonomyTags",
      title: "Taxonomy Tags",
      components: { input: SharedTagsInput },
    }),
    defineField({
      type: "array",
      name: "topics",
      title: "Topics",
      of: [defineArrayMember({ type: "reference", to: [{ type: "topic" }] })],
    }),
  ],
});
