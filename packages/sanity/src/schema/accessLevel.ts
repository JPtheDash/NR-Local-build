import { defineField, defineType } from "sanity";

const entitlementCodePattern = /^[a-z0-9]+$/;

export const accessLevel = defineType({
  type: "document",
  name: "accessLevel",
  title: "Access Level",
  fields: [
    defineField({
      type: "string",
      name: "title",
      title: "Title",
      description: 'Editorial label, e.g. "NR Plus".',
      validation: (e) => e.required(),
    }),
    defineField({
      type: "string",
      name: "entitlementCode",
      title: "Entitlement Code",
      description:
        'Recurly entitlement code that gates this content, e.g. "dca". Must match the Recurly Entitlement Code.',
      validation: (e) =>
        e
          .required()
          .regex(entitlementCodePattern)
          .error(
            "Use a lowercase Recurly entitlement code (letters and numbers only).",
          ),
    }),
    defineField({
      type: "url",
      name: "subscriptionLandingPageUrl",
      title: "Subscription Landing Page URL",
      description:
        'Destination for the paywall banner\'s "Become a Member" / "See Subscription Offers" CTAs.',
      validation: (rule) =>
        rule.required().uri({ allowRelative: true, scheme: ["http", "https"] }),
    }),
    defineField({
      type: "reference",
      name: "paywallBanner",
      title: "Paywall Banner",
      description:
        "Banner copy for locked articles (zero articles left vs create-an-account variants).",
      to: [{ type: "paywallBanner" }],
    }),
  ],
});
