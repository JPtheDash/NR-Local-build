import { defineField, defineType } from "sanity";

export const fastSlowContentPackageColumnVariants = [
  { title: "Magazine Archive", value: "magazineArchive" },
  { title: "Article", value: "article" },
] as const;

export type FastSlowContentPackageColumnVariant =
  (typeof fastSlowContentPackageColumnVariants)[number]["value"];

type FastSlowContentPackageColumnParent = Readonly<{
  variant?: FastSlowContentPackageColumnVariant;
}>;

function isColumnVariant(
  parent: unknown,
  variant: FastSlowContentPackageColumnVariant,
): boolean {
  if (typeof parent !== "object" || parent == null) {
    return false;
  }

  return (parent as FastSlowContentPackageColumnParent).variant === variant;
}

export const fastSlowContentPackageColumn = defineType({
  type: "object",
  name: "fastSlowContentPackageColumn",
  title: "Fast & Slow Content Package Column",
  fields: [
    defineField({
      type: "string",
      name: "variant",
      title: "Variant",
      options: {
        list: [...fastSlowContentPackageColumnVariants],
        layout: "dropdown",
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      type: "reference",
      name: "magazineArchive",
      title: "Magazine Archive",
      to: [{ type: "article" }],
      hidden: ({ parent }) => !isColumnVariant(parent, "magazineArchive"),
      validation: (Rule) =>
        Rule.custom((value, context) => {
          if (!isColumnVariant(context.parent, "magazineArchive")) {
            return true;
          }

          return value ? true : "Magazine archive is required";
        }),
    }),
    defineField({
      type: "reference",
      name: "article",
      title: "Article",
      to: [{ type: "article" }],
      hidden: ({ parent }) => !isColumnVariant(parent, "article"),
      validation: (Rule) =>
        Rule.custom((value, context) => {
          if (!isColumnVariant(context.parent, "article")) {
            return true;
          }

          return value ? true : "Article is required";
        }),
    }),
  ],
});
