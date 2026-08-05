import { defineField, defineType } from "sanity";

import { SECTION_HUB_LAYOUTS } from "../lib/hub/hub-layout";
import { isReservedTopLevelSegment } from "../lib/urls/reserved-path-segments";

export const section = defineType({
  type: "document",
  name: "section",
  title: "Section",
  fields: [
    defineField({
      type: "string",
      name: "title",
      title: "Title",
      validation: (e) => e.required(),
    }),
    defineField({
      type: "slug",
      name: "slug",
      title: "Slug",
      options: {
        source: "title",
      },
      validation: (e) =>
        e
          .required()
          .custom((value) =>
            value?.current && isReservedTopLevelSegment(value.current)
              ? `"${value.current}" is a reserved route and can't be used as a section slug`
              : true,
          ),
    }),
    defineField({ type: "text", name: "description", title: "Description" }),
    defineField({
      type: "string",
      name: "layout",
      title: "Hub Page Layout",
      description:
        "How this section's hub page is laid out. “Expandable Stories” leads with a standard card package and lists stories that expand to the full article in place.",
      options: { list: [...SECTION_HUB_LAYOUTS], layout: "radio" },
      initialValue: "default",
    }),
    defineField({ type: "image", name: "image", title: "Image" }),
    defineField({
      type: "image",
      name: "logo",
      title: "Logo",
      description:
        "Wordmark shown in place of the title on this section's listing page. Leave empty to show the title as text instead.",
      fields: [
        defineField({
          type: "string",
          name: "alt",
          title: "Alternative Text",
          description:
            "Describes the wordmark for screen readers. Usually just the section name.",
          validation: (e) => e.required(),
        }),
      ],
    }),
    defineField({
      type: "reference",
      name: "newsletter",
      title: "Newsletter",
      description:
        "The newsletter for this section. When set, the section listing page offers a sign-up form.",
      to: [{ type: "newsletter" }],
    }),
    defineField({
      type: "boolean",
      name: "hideOnFrontend",
      title: "Hide on Frontend",
      description:
        "When on, this section is completely hidden from nationalreview.com — including article eyebrows/labels, the Fast & Slow corner section, and sticky-ad topic packages. Does not affect Apple News.",
      initialValue: false,
    }),
    defineField({
      type: "array",
      name: "featuredStories",
      title: "Featured Stories",
      description:
        "Hand-picked stories for the three slots at the top of this section's hub page, in order. Leave empty to use the section's most recent stories; pick one or two to fill only the leading slots and let the rest fill in automatically.",
      of: [{ type: "reference", to: [{ type: "article" }] }],
      validation: (e) => e.max(3).unique(),
    }),
    defineField({
      type: "array",
      name: "featuredAuthors",
      title: "Featured Authors",
      description:
        "Hand-picked authors for the “Our Voices” carousel, in order. The rest of the carousel fills with the section's other authors by how recently they published here, skipping anyone already listed.",
      of: [{ type: "reference", to: [{ type: "person" }] }],
      validation: (e) => e.unique(),
    }),
    defineField({
      type: "object",
      name: "editorialWorkflow",
      title: "Editorial Workflow",
      options: { collapsible: true, collapsed: false },
      fields: [
        defineField({
          type: "boolean",
          name: "hasOwnBoardRow",
          title: "Show as its own row on the Workflow Board",
          description:
            "When on, this section gets a dedicated row on the editorial Workflow Board. Sections without this setting are grouped into a single generic “Article” row.",
          initialValue: false,
        }),
        defineField({
          type: "boolean",
          name: "requiresProof",
          title: "Send articles through the Proof stage",
          description:
            "When on, articles in this section include the Proof copy-edit stage in their workflow.",
          initialValue: false,
        }),
      ],
    }),
  ],
});
