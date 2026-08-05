import { LinkIcon } from "@sanity/icons/Link";
import { UserIcon } from "@sanity/icons/User";
import { defineArrayMember, defineField, defineType } from "sanity";

import { SanityUserInput } from "../components/sanity-user-input";

const duplicatePlatformValidation = (items: unknown) => {
  if (!items || !Array.isArray(items)) {
    return true;
  }

  const platforms = items
    .map((item) =>
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      item && typeof item === "object" && "platform" in item
        ? // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
          item.platform
        : undefined,
    )
    .filter((platform): platform is string => Boolean(platform));

  const hasDuplicate = platforms.length !== new Set(platforms).size;
  return hasDuplicate ? "Each platform can only be added once" : true;
};

export const person = defineType({
  type: "document",
  name: "person",
  title: "Person",
  icon: UserIcon,
  preview: {
    select: {
      title: "displayNameByline",
      media: "headshot",
    },
  },
  groups: [
    { name: "details", title: "Details", default: true },
    { name: "profile", title: "Profile" },
    { name: "authorPage", title: "Author Page" },
    { name: "links", title: "Links", icon: LinkIcon },
  ],
  fieldsets: [
    {
      name: "legalName",
      title: "Legal name",
      options: { columns: 3 },
    },
    {
      name: "honorifics",
      title: "Honorifics",
      options: { columns: 2 },
    },
    {
      name: "bio",
      title: "Bio",
    },
  ],
  fields: [
    defineField({
      type: "string",
      name: "firstName",
      title: "First Name",
      group: "details",
      fieldset: "legalName",
      validation: (e) => e.required(),
    }),
    defineField({
      type: "string",
      name: "middleName",
      title: "Middle Name",
      group: "details",
      fieldset: "legalName",
    }),
    defineField({
      type: "string",
      name: "lastName",
      title: "Last Name",
      group: "details",
      fieldset: "legalName",
      validation: (e) => e.required(),
    }),
    defineField({
      type: "string",
      name: "titleHonorific",
      title: "Title/Honorific",
      group: "details",
      fieldset: "honorifics",
    }),
    defineField({
      type: "string",
      name: "suffix",
      title: "Suffix",
      group: "details",
      fieldset: "honorifics",
    }),
    defineField({
      type: "string",
      name: "displayNameByline",
      title: "Display Name/Byline",
      group: "details",
      validation: (e) => e.required(),
    }),
    defineField({
      type: "slug",
      name: "slug",
      title: "Slug",
      group: "details",
      options: {
        source: "displayNameByline",
        maxLength: 96,
      },
      validation: (e) => e.required(),
    }),
    defineField({
      type: "string",
      name: "sanityUserId",
      title: "Studio Account",
      description:
        "Link this person to a Studio login so new articles can default the byline to them.",
      group: "details",
      components: { input: SanityUserInput },
    }),
    defineField({
      type: "string",
      name: "slackHandle",
      title: "Slack Member ID",
      description:
        "Slack member ID (e.g. U0123ABCD, from their Slack profile → More → Copy member ID). Used to DM them when an article is assigned to them.",
      group: "details",
    }),
    defineField({
      type: "image",
      name: "headshot",
      title: "Headshot",
      group: "profile",
    }),
    defineField({
      type: "array",
      name: "shortBio",
      title: "Short Bio",
      group: "profile",
      fieldset: "bio",
      of: [defineArrayMember({ type: "block" })],
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "array",
      name: "bio",
      title: "Bio",
      group: "profile",
      fieldset: "bio",
      of: [defineArrayMember({ type: "block" })],
    }),
    defineField({
      type: "personRole",
      name: "role",
      title: "Role",
      group: "profile",
    }),
    defineField({
      type: "boolean",
      name: "displayInAuthorsList",
      title: "Display in authors list",
      description: "Whether this person appears in the site's authors listing.",
      group: "profile",
      initialValue: false,
    }),
    defineField({
      type: "array",
      name: "contentPackages",
      title: "Content Packages",
      description:
        "Layout of this person's author page, top to bottom. Packages default to the author's own content in reverse-chronological order; pick specific items in a package to override.",
      group: "authorPage",
      of: [
        defineArrayMember({ type: "authorFeaturedContentPackage" }),
        defineArrayMember({ type: "authorSocialQuotesContentPackage" }),
        defineArrayMember({ type: "authorSocialFeedContentPackage" }),
        defineArrayMember({ type: "authorAdvertisementContentPackage" }),
        defineArrayMember({ type: "authorMediaContentPackage" }),
        defineArrayMember({ type: "authorStoriesContentPackage" }),
        defineArrayMember({ type: "authorContentPackage" }),
      ],
    }),
    defineField({
      type: "array",
      name: "socialMediaAccounts",
      title: "Social accounts",
      group: "links",
      of: [defineArrayMember({ type: "socialMediaAccount" })],
      validation: (rule) => rule.custom(duplicatePlatformValidation),
    }),
    defineField({
      type: "array",
      name: "rssFeed",
      title: "RSS feeds",
      group: "links",
      of: [defineArrayMember({ type: "rssFeed" })],
    }),
  ],
});
