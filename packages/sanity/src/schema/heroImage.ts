import { defineField, defineType } from "sanity";

export const heroImage = defineType({
  type: "object",
  name: "heroImage",
  title: "Hero Image",
  fields: [
    defineField({
      type: "image",
      name: "image",
      title: "Image",
      options: { hotspot: true },
    }),
    defineField({
      type: "string",
      name: "alt",
      title: "Alt text",
      validation: (e) => e.required(),
    }),
    defineField({ type: "string", name: "caption", title: "Caption" }),
  ],
});
