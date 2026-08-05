import { EnvelopeIcon } from "@sanity/icons/Envelope";
import { defineField, defineType } from "sanity";
import type { CustomValidator } from "sanity";

import { isKnownNewsletterId, NEWSLETTER_IDS } from "@nr/shared/newsletter-ids";

import { SANITY_API_VERSION } from "../lib/sanity-api-version";

// options.list only constrains the Studio UI; validation is what actually
// enforces the closed set (and uniqueness) on publish.
const validateNewsletterId: CustomValidator<string | undefined> = async (
  value,
  context,
) => {
  if (!value) {
    return true;
  }
  if (!isKnownNewsletterId(value)) {
    return "Choose one of the supported newsletter ids.";
  }
  const client = context.getClient({ apiVersion: SANITY_API_VERSION });
  const documentId = context.document?._id.replace(/^drafts\./, "") ?? "";
  const duplicates = await client.fetch<number>(
    `count(*[_type == "newsletter" && slug == $slug && !(_id in [$id, "drafts." + $id])])`,
    { slug: value, id: documentId },
  );
  return duplicates === 0 ? true : "Another newsletter already uses this id.";
};

export const newsletter = defineType({
  type: "document",
  name: "newsletter",
  title: "Newsletter",
  icon: EnvelopeIcon,
  preview: {
    select: {
      title: "title",
      subtitle: "frequencyLabel",
      media: "coverImage.image",
    },
  },
  fields: [
    defineField({
      type: "string",
      name: "title",
      title: "Title",
      validation: (e) => e.required(),
    }),
    defineField({
      type: "string",
      name: "slug",
      title: "Newsletter ID",
      description:
        "Recorded on every subscription and pushed to Customer.io, Recombee, and the warehouse — never change it once subscribers exist. Each id can back only one newsletter.",
      options: {
        list: NEWSLETTER_IDS.map((id) => ({ title: id, value: id })),
        layout: "dropdown",
      },
      validation: (e) => e.required().custom(validateNewsletterId),
    }),
    defineField({
      type: "string",
      name: "frequencyLabel",
      title: "Frequency",
      validation: (e) => e.required(),
    }),
    defineField({
      type: "text",
      name: "description",
      title: "Description",
      validation: (e) => e.required(),
    }),
    defineField({
      type: "heroImage",
      name: "coverImage",
      title: "Cover Image",
      validation: (e) => e.required(),
    }),
  ],
});
