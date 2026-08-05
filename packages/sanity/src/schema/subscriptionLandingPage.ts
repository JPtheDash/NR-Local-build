import { CreditCardIcon } from "@sanity/icons/CreditCard";
import { defineArrayMember, defineField, defineType } from "sanity";

import { SANITY_API_VERSION } from "../lib/sanity-api-version";

export const subscriptionLandingPage = defineType({
  type: "document",
  name: "subscriptionLandingPage",
  title: "Subscription Landing Page",
  icon: CreditCardIcon,
  fields: [
    defineField({
      type: "string",
      name: "title",
      title: "Title",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "slug",
      name: "slug",
      title: "Slug",
      options: {
        source: "title",
        maxLength: 96,
      },
      validation: (rule) =>
        rule.required().custom(async (value, context) => {
          if (!value?.current) {
            return true;
          }
          const client = context.getClient({
            apiVersion: SANITY_API_VERSION,
          });
          const count = await client.fetch<number>(
            `count(*[_type == "subscriptionLandingPage" && slug.current == $slug && _id != $id])`,
            { slug: value.current, id: context.document?._id ?? "" },
          );
          return count === 0
            ? true
            : "Slug must be unique across subscription landing pages";
        }),
    }),
    defineField({
      type: "string",
      name: "heading",
      title: "Page Heading",
      description: "Hero text displayed beneath the navigation bar",
    }),
    defineField({
      type: "seoMetadata",
      name: "seoMetadata",
      title: "SEO Metadata",
    }),
    defineField({
      type: "array",
      name: "subscriptionPlans",
      title: "Subscription Plans",
      of: [defineArrayMember({ type: "subscriptionPlan" })],
    }),
    defineField({
      type: "array",
      name: "contentPackages",
      title: "Content Packages",
      description:
        "Reusable content blocks displayed on the landing page. Drag items to reorder them.",
      of: [
        defineArrayMember({
          type: "valuePropThreeUpContentPackage",
        }),
      ],
    }),
    defineField({
      type: "array",
      name: "lowDensityContentPackages",
      title: "Low Density Content Packages",
      description: "Optional. Render below the subscription plans, in order.",
      of: [defineArrayMember({ type: "lowDensityContentPackage" })],
    }),
    defineField({
      type: "reference",
      name: "checkoutDaisyChain",
      title: "Checkout Daisy Chain",
      to: [{ type: "checkoutDaisyChain" }],
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: { title: "title", slug: "slug.current" },
    prepare({ title, slug }) {
      return {
        title: title ?? "Subscription Landing Page",
        subtitle: slug,
      };
    },
  },
});
