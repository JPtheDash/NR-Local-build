import { UsersIcon } from "@sanity/icons/Users";
import { defineArrayMember, defineField, defineType } from "sanity";
import type { CustomValidator, Reference } from "sanity";

import { SANITY_API_VERSION } from "../lib/sanity-api-version";

const duplicateColumnKeyValidation: CustomValidator<unknown[] | undefined> = (
  items,
) => {
  const keys = (items ?? [])
    .map((item) =>
      item && typeof item === "object" && "columnKey" in item
        ? item.columnKey
        : undefined,
    )
    .filter((key): key is string => Boolean(key));

  const hasDuplicate = keys.length !== new Set(keys).size;
  return hasDuplicate ? "Each report section can only be added once" : true;
};

const contributorTypeLabel = (contributorType: unknown): string | undefined => {
  if (contributorType === "staff") {
    return "Staff writer";
  }
  if (contributorType === "freelance") {
    return "Freelance author";
  }
  return undefined;
};

const validateUniquePerson: CustomValidator<Reference | undefined> = async (
  value,
  context,
) => {
  if (!value?._ref) {
    return true;
  }
  const client = context.getClient({ apiVersion: SANITY_API_VERSION });
  const documentId = context.document?._id.replace(/^drafts\./, "") ?? "";
  const duplicates = await client.fetch<number>(
    `count(*[_type == "contributorTerms" && person._ref == $personRef && !(_id in [$id, "drafts." + $id])])`,
    { personRef: value._ref, id: documentId },
  );
  return duplicates === 0 ? true : "This person already has contributor terms";
};

export const contributorTerms = defineType({
  type: "document",
  name: "contributorTerms",
  title: "Contributor Terms",
  icon: UsersIcon,
  preview: {
    select: { title: "person.displayNameByline", subtitle: "contributorType" },
    prepare: ({ title, subtitle }) => ({
      title: title ?? "No person selected",
      subtitle: contributorTypeLabel(subtitle),
    }),
  },
  fields: [
    defineField({
      type: "reference",
      name: "person",
      title: "Person",
      to: [{ type: "person" }],
      options: { disableNew: true },
      validation: (rule) => rule.required().custom(validateUniquePerson),
    }),
    defineField({
      type: "string",
      name: "contributorType",
      title: "Contributor Type",
      options: {
        list: [
          { title: "Staff writer", value: "staff" },
          { title: "Freelance author", value: "freelance" },
        ],
        layout: "radio",
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "array",
      name: "sectionTargets",
      title: "Section Targets",
      description: "Monthly publishing targets per report section.",
      of: [defineArrayMember({ type: "sectionTarget" })],
      hidden: ({ document }) => document?.contributorType !== "staff",
      validation: (rule) => rule.custom(duplicateColumnKeyValidation),
    }),
    defineField({
      type: "number",
      name: "ratePerArticle",
      title: "Rate Per Article (USD)",
      description: "Amount owed for each published article.",
      validation: (rule) => rule.min(0),
      hidden: ({ document }) => document?.contributorType !== "freelance",
    }),
  ],
});
