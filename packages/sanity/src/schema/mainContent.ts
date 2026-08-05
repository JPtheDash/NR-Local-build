import { defineField, defineType } from "sanity";

export const mainContent = defineType({
  type: "object",
  name: "mainContent",
  title: "Main Content",
  fields: [
    defineField({
      type: "reference",
      name: "featuredArticle",
      title: "Featured Article",
      to: [{ type: "article" }],
      validation: (e) => e.required(),
    }),
  ],
});
