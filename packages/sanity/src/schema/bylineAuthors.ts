import { defineField, defineType, defineArrayMember } from "sanity";

export const bylineAuthors = defineType({
  type: "object",
  name: "bylineAuthors",
  title: "Byline/Author(s)",
  fields: [
    defineField({
      type: "string",
      name: "customByline",
      title: "Custom Byline",
    }),
    defineField({
      type: "array",
      name: "authors",
      title: "Authors",
      of: [defineArrayMember({ type: "reference", to: [{ type: "person" }] })],
    }),
  ],
});
