import { defineArrayMember, defineField, defineType } from "sanity";

export const navExpandedMenuPrimarySlotTypes = [
  { title: "Topics List", value: "topicsList" },
  { title: "Authors List", value: "authorsList" },
  { title: "Large Links List", value: "largeLinksList" },
  { title: "Small Links List", value: "smallLinksList" },
  { title: "Featured", value: "featured" },
] as const;

export const navExpandedMenuSecondarySlotTypes = [
  { title: "Authors List", value: "authorsList" },
  { title: "Large Links List", value: "largeLinksList" },
  { title: "Small Links List", value: "smallLinksList" },
] as const;

export type NavExpandedMenuPrimarySlotType =
  (typeof navExpandedMenuPrimarySlotTypes)[number]["value"];

export type NavExpandedMenuSecondarySlotType =
  (typeof navExpandedMenuSecondarySlotTypes)[number]["value"];

export type NavExpandedMenuSlotType =
  NavExpandedMenuPrimarySlotType | NavExpandedMenuSecondarySlotType;

export const navExpandedMenuSlotTypeLabels = Object.fromEntries(
  navExpandedMenuPrimarySlotTypes.map(({ title, value }) => [value, title]),
) as Record<NavExpandedMenuPrimarySlotType, string>;

type NavExpandedMenuSlotParent = Readonly<{
  slotType?: NavExpandedMenuSlotType;
}>;

function isSlotType(
  parent: unknown,
  slotType: NavExpandedMenuSlotType,
): boolean {
  if (typeof parent !== "object" || parent == null) {
    return false;
  }

  return (parent as NavExpandedMenuSlotParent).slotType === slotType;
}

function validateRequiredReferences(
  value: unknown,
  label: string,
): true | string {
  if (!Array.isArray(value) || value.length === 0) {
    return `${label} is required`;
  }

  return true;
}

const navExpandedMenuSharedSlotFields = [
  defineField({
    type: "string",
    name: "label",
    title: "Label",
    validation: (rule) =>
      rule.custom((value, context) => {
        const slotType = (
          context.parent as NavExpandedMenuSlotParent | undefined
        )?.slotType;

        if (slotType == null) {
          return true;
        }

        if (typeof value !== "string" || value.trim().length === 0) {
          return "Label is required";
        }

        return true;
      }),
  }),
  defineField({
    type: "array",
    name: "topics",
    title: "Topics",
    description: "References to L1 or L2 topics.",
    of: [
      defineArrayMember({
        type: "reference",
        to: [{ type: "topic" }],
        options: {
          filter: "defined(slug.current)",
        },
      }),
    ],
    hidden: ({ parent }) => !isSlotType(parent, "topicsList"),
    validation: (rule) =>
      rule.custom((value, context) => {
        if (context.hidden) {
          return true;
        }

        return validateRequiredReferences(value, "Topics");
      }),
  }),
  defineField({
    type: "array",
    name: "authors",
    title: "Authors",
    of: [
      defineArrayMember({
        type: "reference",
        to: [{ type: "person" }],
      }),
    ],
    hidden: ({ parent }) => !isSlotType(parent, "authorsList"),
    validation: (rule) =>
      rule.custom((value, context) => {
        if (context.hidden) {
          return true;
        }

        return validateRequiredReferences(value, "Authors");
      }),
  }),
  defineField({
    type: "array",
    name: "largeLinks",
    title: "Links",
    description: "Image links and text links can be combined.",
    of: [
      defineArrayMember({ type: "navImageLink", title: "Image Link" }),
      defineArrayMember({ type: "navTextLink", title: "Text Link" }),
    ],
    hidden: ({ parent }) => !isSlotType(parent, "largeLinksList"),
    validation: (rule) =>
      rule.custom((value, context) => {
        if (context.hidden) {
          return true;
        }

        return validateRequiredReferences(value, "Links");
      }),
  }),
  defineField({
    type: "array",
    name: "textLinks",
    title: "Links",
    of: [defineArrayMember({ type: "navTextLink" })],
    hidden: ({ parent }) => !isSlotType(parent, "smallLinksList"),
    validation: (rule) =>
      rule.custom((value, context) => {
        if (context.hidden) {
          return true;
        }

        return validateRequiredReferences(value, "Links");
      }),
  }),
  defineField({
    type: "image",
    name: "image",
    title: "Image",
    hidden: ({ parent }) => !isSlotType(parent, "featured"),
  }),
  defineField({
    type: "array",
    name: "articles",
    title: "Articles",
    of: [
      defineArrayMember({
        type: "reference",
        to: [{ type: "article" }],
      }),
    ],
    hidden: ({ parent }) => !isSlotType(parent, "featured"),
    validation: (rule) =>
      rule.custom((value, context) => {
        if (context.hidden) {
          return true;
        }

        const required = validateRequiredReferences(value, "Articles");

        if (required !== true) {
          return required;
        }

        if (Array.isArray(value) && value.length > 3) {
          return "Maximum 3 articles allowed";
        }

        return true;
      }),
  }),
  defineField({
    type: "reference",
    name: "magazineIssue",
    title: "Magazine Issue",
    to: [{ type: "magazineIssue" }],
    hidden: ({ parent }) => !isSlotType(parent, "featured"),
  }),
] as const;

const navExpandedMenuSlotFields = [
  defineField({
    type: "string",
    name: "slotType",
    title: "Slot Type",
    options: {
      list: [...navExpandedMenuPrimarySlotTypes],
      layout: "dropdown",
    },
    validation: (rule) => rule.required(),
  }),
  ...navExpandedMenuSharedSlotFields,
] as const;

const navExpandedMenuSecondarySlotFields = [
  defineField({
    type: "string",
    name: "slotType",
    title: "Slot Type",
    options: {
      list: [...navExpandedMenuSecondarySlotTypes],
      layout: "dropdown",
    },
    validation: (rule) => rule.required(),
  }),
  ...navExpandedMenuSharedSlotFields,
] as const;

const navExpandedMenuSlotPreview = {
  select: {
    slotType: "slotType",
    label: "label",
  },
  prepare({
    slotType,
    label,
  }: {
    slotType?: NavExpandedMenuPrimarySlotType;
    label?: string;
  }) {
    return {
      title:
        label ??
        (slotType == null ? "Slot" : navExpandedMenuSlotTypeLabels[slotType]),
      subtitle:
        slotType == null ? undefined : navExpandedMenuSlotTypeLabels[slotType],
    };
  },
};

export const navExpandedMenuSlot = defineType({
  type: "object",
  name: "navExpandedMenuSlot",
  title: "Expanded Menu Slot",
  fields: [...navExpandedMenuSlotFields],
  preview: navExpandedMenuSlotPreview,
});

export const navExpandedMenuSecondarySlot = defineType({
  type: "object",
  name: "navExpandedMenuSecondarySlot",
  title: "Expanded Menu Secondary Slot",
  fields: [...navExpandedMenuSecondarySlotFields],
  preview: navExpandedMenuSlotPreview,
});
