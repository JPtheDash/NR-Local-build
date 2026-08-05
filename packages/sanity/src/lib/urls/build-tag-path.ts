import { slugify } from "./slugify";

export const buildTagPath = (
  tagValue: string | null | undefined,
): string | null => {
  const slug = slugify(tagValue ?? "");
  return slug ? `/tags/${slug}` : null;
};
