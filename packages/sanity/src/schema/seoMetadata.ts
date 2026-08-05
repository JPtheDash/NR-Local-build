import { defineField, defineType } from "sanity";

export const seoMetadata = defineType({
  type: "object",
  name: "seoMetadata",
  title: "SEO Metadata",
  fields: [
    defineField({
      type: "boolean",
      name: "noIndex",
      title: "No Index",
      description: "Hide this page from search engines and the site map",
      validation: (e) => e.required(),
    }),
    defineField({
      type: "string",
      name: "title",
      title: "Title",
      description: "override the item title, <60 characters",
    }),
    defineField({
      type: "text",
      name: "description",
      title: "Description",
      description: "< 155 characters",
    }),
    defineField({ type: "image", name: "ogImage", title: "OG Image" }),
  ],
});
