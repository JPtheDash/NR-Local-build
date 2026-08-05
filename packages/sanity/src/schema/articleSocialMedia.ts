import { defineField, defineType } from "sanity";

export const articleSocialMedia = defineType({
  type: "object",
  name: "articleSocialMedia",
  title: "Social Media",
  fields: [
    defineField({
      type: "string",
      name: "headline",
      title: "Social Media Headline",
    }),
    defineField({
      type: "image",
      name: "image",
      title: "Social Media Image",
    }),
    defineField({
      type: "text",
      name: "postText",
      title: "Social Media Post Text",
    }),
  ],
});
