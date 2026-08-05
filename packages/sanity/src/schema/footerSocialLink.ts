import { defineField, defineType } from "sanity";

export const footerSocialLinkPlatforms = [
  { title: "Facebook", value: "facebook" },
  { title: "X", value: "x" },
  { title: "YouTube", value: "youtube" },
  { title: "Threads", value: "threads" },
  { title: "TikTok", value: "tiktok" },
  { title: "Reddit", value: "reddit" },
  { title: "Rumble", value: "rumble" },
  { title: "Instagram", value: "instagram" },
  { title: "LinkedIn", value: "linkedin" },
] as const;

export const footerSocialLink = defineType({
  type: "object",
  name: "footerSocialLink",
  title: "Social Link",
  fields: [
    defineField({
      type: "string",
      name: "platform",
      title: "Platform",
      description:
        "Picks the icon. A platform without a matching icon is not shown.",
      options: { list: [...footerSocialLinkPlatforms] },
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "string",
      name: "href",
      title: "Href",
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: {
      title: "platform",
      subtitle: "href",
    },
  },
});
