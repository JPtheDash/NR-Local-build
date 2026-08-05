import { CreditCardIcon } from "@sanity/icons/CreditCard";
import { defineArrayMember, defineField, defineType } from "sanity";
import type { FieldDefinition } from "sanity";

const paywallBannerVariantFields: FieldDefinition[] = [
  defineField({
    type: "array",
    name: "visualAssets",
    title: "Visual Assets",
    description:
      "Optional illustrations. Paywall typically uses one centered asset.",
    of: [
      defineArrayMember({
        type: "image",
        options: { hotspot: true },
        fields: [
          defineField({
            type: "string",
            name: "alt",
            title: "Alt text",
            validation: (rule) => rule.required(),
          }),
        ],
      }),
    ],
    validation: (rule) => rule.max(2),
  }),
  defineField({
    type: "string",
    name: "overline",
    title: "Overline",
    description:
      'Optional label above the title (for example "Exclusive Offer").',
  }),
  defineField({
    type: "string",
    name: "title",
    title: "Title",
    description:
      'Optional headline. Include {{count}} where the remaining free article count should appear (for example "You have {{count}} free articles remaining").',
  }),
  defineField({
    type: "text",
    name: "description",
    title: "Description",
    rows: 3,
    description: "Optional supporting text under the title.",
  }),
];

const createAccountFields: FieldDefinition[] = [
  defineField({
    type: "string",
    name: "title",
    title: "Title",
    description:
      'Heading for the inline sign-in form (for example "Create a free account, or log in to access this article"). The rest of the card — "Unlock unlimited access" and the CTA — is fixed in code.',
  }),
];

/**
 * Paywall banner copy for locked articles. Holds both meter-exhaustion and
 * anonymous/create-account variants; accessLevel documents reference this.
 * CTAs are fixed in code (see PaywallBanner) rather than authored here.
 */
export const paywallBanner = defineType({
  type: "document",
  name: "paywallBanner",
  title: "Paywall Banner",
  icon: CreditCardIcon,
  preview: {
    select: { title: "title" },
    prepare({ title }) {
      return { title: title ?? "Paywall Banner" };
    },
  },
  fields: [
    defineField({
      type: "string",
      name: "title",
      title: "Internal Title",
      description: "Studio label only — not shown on the site.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "object",
      name: "zeroArticlesLeft",
      title: "Zero Articles Left",
      description:
        'Shown to logged-in users who lack the required entitlement and have no metered free articles remaining. CTAs are fixed: "Become a Member" links to the access level\'s subscription landing page; "Or Sign In To Access" opens sign in.',
      fields: paywallBannerVariantFields,
    }),
    defineField({
      type: "object",
      name: "createAccount",
      title: "Create an Account",
      description:
        'Shown when the visitor is not logged in (or otherwise should be prompted to create an account). Renders an inline sign-in form under this title — no image, overline, or description. CTA is fixed: "See Subscription Offers" links to the access level\'s subscription landing page.',
      fields: createAccountFields,
    }),
  ],
});
