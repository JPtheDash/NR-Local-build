import { defineArrayMember, defineField, defineType } from "sanity";

export const footerColumn = defineType({
  type: "object",
  name: "footerColumn",
  title: "Footer Column",
  fields: [
    defineField({
      type: "string",
      name: "heading",
      title: "Heading",
      description: "For: Topics, Series, Podcasts & Videos, About Us",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "boolean",
      name: "alwaysExpanded",
      title: "Always Expanded on Mobile",
      description:
        "Keeps the column open on mobile instead of collapsing it into an accordion. Used by the Subscribe column.",
      initialValue: false,
    }),
    defineField({
      type: "array",
      name: "links",
      title: "Links",
      description:
        "Text links, or image links for series wordmarks. Image links are shown as the uploaded logo.",
      of: [
        defineArrayMember({ type: "navTextLink", title: "Text Link" }),
        defineArrayMember({ type: "navImageLink", title: "Image Link" }),
      ],
    }),
    defineField({
      type: "navPromoLink",
      name: "cta",
      title: "Call To Action",
      description:
        "Optional button below the links. For: Subscribe for $2 a week",
    }),
  ],
  preview: {
    select: {
      title: "heading",
      links: "links",
    },
    prepare({ title, links }: { title?: string; links?: readonly unknown[] }) {
      const linkCount = links?.length ?? 0;

      return {
        title: title ?? "Footer Column",
        subtitle: `${linkCount} links`,
      };
    },
  },
});
