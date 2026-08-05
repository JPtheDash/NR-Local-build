import { defineField, defineType } from "sanity";

type PromoBannerAudience = "nonSubscribers" | "subscribers" | "all";

type PromoBannerParent = Readonly<{
  audience?: PromoBannerAudience;
}>;

function isSubscribersAudience(parent: unknown): boolean {
  return (parent as PromoBannerParent | undefined)?.audience === "subscribers";
}

export const promoBanner = defineType({
  type: "object",
  name: "promoBanner",
  title: "Promo Banner",
  fields: [
    defineField({
      type: "boolean",
      name: "enabled",
      title: "Enabled",
      description:
        "Master switch. When off, the banner is hidden regardless of audience.",
    }),
    defineField({
      type: "string",
      name: "headline",
      title: "Headline",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "text",
      name: "subtitle",
      title: "Subtitle",
      rows: 2,
    }),
    defineField({
      type: "string",
      name: "ctaLabel",
      title: "CTA Label",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "string",
      name: "ctaLink",
      title: "CTA Link",
      description:
        "Destination URL for the CTA button (e.g. subscription upgrade).",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "string",
      name: "backgroundColor",
      title: "Background Color",
      options: {
        list: [
          { title: "Information (light blue)", value: "information" },
          { title: "Promo", value: "promo" },
        ],
        layout: "radio",
      },
      initialValue: "information",
    }),
    defineField({
      type: "string",
      name: "audience",
      title: "Audience",
      description: "Who should see this banner.",
      options: {
        list: [
          { title: "Non-subscribers", value: "nonSubscribers" },
          { title: "Subscribers", value: "subscribers" },
          { title: "Everyone", value: "all" },
        ],
        layout: "radio",
      },
    }),
    defineField({
      type: "reference",
      name: "accessLevel",
      title: "Access Level",
      description:
        "Optional. When set, the banner is shown only to subscribers with an active entitlement for this access level.",
      to: [{ type: "accessLevel" }],
      hidden: ({ parent }) => !isSubscribersAudience(parent),
    }),
  ],
  preview: {
    select: {
      title: "headline",
      subtitle: "ctaLabel",
      enabled: "enabled",
    },
    prepare({ title, subtitle, enabled }) {
      return {
        title: title ?? "Promo Banner",
        subtitle: enabled === false ? `${subtitle ?? ""} (disabled)` : subtitle,
      };
    },
  },
});
