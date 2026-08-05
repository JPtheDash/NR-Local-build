import { defineArrayMember, defineField, defineType } from "sanity";

export const footer = defineType({
  type: "object",
  name: "footer",
  title: "Footer",
  groups: [
    { name: "columns", title: "Columns", default: true },
    { name: "bands", title: "Newsletter, Social & Support" },
    { name: "legal", title: "Legal" },
  ],
  fields: [
    defineField({
      type: "array",
      name: "columns",
      title: "Columns",
      description:
        "Link columns shown below the wordmark. On mobile each column collapses into an accordion unless it is marked always expanded.",
      group: "columns",
      of: [defineArrayMember({ type: "footerColumn" })],
    }),
    defineField({
      type: "navPromoLink",
      name: "newsletterCta",
      title: "Newsletter Sign Up",
      description: "For: Sign up for our newsletters",
      group: "bands",
    }),
    defineField({
      type: "string",
      name: "newsletterHeading",
      title: "Newsletter Heading",
      description: "For: Sign up to our emails",
      group: "bands",
    }),
    defineField({
      type: "string",
      name: "socialHeading",
      title: "Social Heading",
      description: "For: Follow us",
      group: "bands",
    }),
    defineField({
      type: "array",
      name: "socialLinks",
      title: "Social Links",
      group: "bands",
      of: [defineArrayMember({ type: "footerSocialLink" })],
    }),
    defineField({
      type: "string",
      name: "supportHeading",
      title: "Support Heading",
      description: "For: Support the National Review",
      group: "bands",
    }),
    defineField({
      type: "navPromoLink",
      name: "supportCta",
      title: "Support Call To Action",
      description: "For: Support Us",
      group: "bands",
    }),
    defineField({
      type: "array",
      name: "legalLinks",
      title: "Legal Links",
      description:
        "For: Privacy Policy, Terms of Service, Submissions, and other utility links",
      group: "legal",
      of: [defineArrayMember({ type: "navTextLink", title: "Legal Link" })],
    }),
    defineField({
      type: "reference",
      name: "legalLanguage",
      title: "Legal Language",
      description: "Shown above the copyright line on every route.",
      group: "legal",
      to: [{ type: "legalLanguage" }],
    }),
    defineField({
      type: "reference",
      name: "nriLegalLanguage",
      title: "NRI Legal Language",
      description:
        "Replaces the legal language when the URL contains an /nri/ path segment.",
      group: "legal",
      to: [{ type: "legalLanguage" }],
    }),
  ],
  preview: {
    select: {
      columns: "columns",
      legalLinks: "legalLinks",
    },
    prepare({
      columns,
      legalLinks,
    }: {
      columns?: readonly unknown[];
      legalLinks?: readonly unknown[];
    }) {
      const columnCount = columns?.length ?? 0;
      const legalLinkCount = legalLinks?.length ?? 0;

      return {
        title: "Footer",
        subtitle: `${columnCount} columns · ${legalLinkCount} legal links`,
      };
    },
  },
});
