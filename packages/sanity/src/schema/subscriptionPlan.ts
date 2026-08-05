import { defineArrayMember, defineField, defineType } from "sanity";

const SUBSCRIPTION_PLAN_TYPES = [
  { title: "Individual", value: "individual" },
  { title: "Group", value: "group" },
  { title: "Gift", value: "gift" },
] as const;

export const subscriptionPlan = defineType({
  type: "object",
  name: "subscriptionPlan",
  title: "Subscription Plan",
  fields: [
    defineField({
      type: "string",
      name: "title",
      title: "Title",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "string",
      name: "planType",
      title: "Plan Type",
      options: {
        list: SUBSCRIPTION_PLAN_TYPES.map(({ title, value }) => ({
          title,
          value,
        })),
        layout: "dropdown",
      },
      validation: (rule) =>
        rule.required().custom((value) => {
          if (value == null) {
            return true;
          }
          const validValues = SUBSCRIPTION_PLAN_TYPES.map(({ value: v }) => v);
          return (validValues as string[]).includes(value)
            ? true
            : `Must be one of: ${validValues.join(", ")}`;
        }),
    }),
    defineField({
      type: "string",
      name: "recurlyId",
      title: "Recurly ID",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "boolean",
      name: "isPhysicalGood",
      title: "Is Physical Good",
      description:
        "When enabled, checkout collects a shipping address for this plan.",
      initialValue: false,
    }),
    defineField({
      type: "image",
      name: "image",
      title: "Image",
      options: { hotspot: true },
    }),
    defineField({
      type: "array",
      name: "benefits",
      title: "Benefits",
      of: [defineArrayMember({ type: "string" })],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      type: "array",
      name: "addonCodes",
      title: "Addon Codes",
      description: "Recurly addon codes bundled with this plan",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      type: "string",
      name: "couponCode",
      title: "Coupon Code",
      description: "Recurly coupon code applied automatically at checkout",
    }),
    defineField({
      type: "string",
      name: "badge",
      title: "Badge",
      description: "Short label shown on the plan card (e.g. 'Most Popular')",
    }),
    defineField({
      type: "string",
      name: "ctaLabel",
      title: "CTA Label",
      description: "Override for the subscribe button text",
    }),
    defineField({
      type: "boolean",
      name: "highlight",
      title: "Highlight",
      description: "Visually emphasise this plan card",
    }),
  ],
  preview: {
    select: { title: "title", planType: "planType", media: "image" },
    prepare({ title, planType, media }) {
      const planTypeLabel = SUBSCRIPTION_PLAN_TYPES.find(
        ({ value }) => value === planType,
      )?.title;

      return {
        title: title ?? "Subscription Plan",
        subtitle: planTypeLabel,
        media,
      };
    },
  },
});
