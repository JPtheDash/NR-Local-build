import { stegaClean } from "next-sanity";

const INVISIBLE_CODE_POINTS = new Set([0x200b, 0x200c, 0x200d, 0xfeff]);

const isPortableTextSpan = (
  child: unknown,
): child is { _type: "span"; text?: string } =>
  typeof child === "object" &&
  child != null &&
  "_type" in child &&
  child._type === "span";

const normalizePortableText = (text: string): string =>
  [...stegaClean(text)]
    .filter((char) => !INVISIBLE_CODE_POINTS.has(char.codePointAt(0) ?? -1))
    .join("")
    .trim();

const blockPlainText = (block: unknown): string => {
  if (
    typeof block !== "object" ||
    block == null ||
    !("_type" in block) ||
    block._type !== "block" ||
    !("children" in block) ||
    !Array.isArray(block.children)
  ) {
    return "";
  }

  return block.children
    .flatMap((child) => {
      if (!isPortableTextSpan(child) || typeof child.text !== "string") {
        return [];
      }

      return [child.text];
    })
    .join("");
};

// Stricter than Sanity's fieldHasContent: also strips stega encoding and editor
// placeholder characters. Lives here rather than @nr/sanity because importing
// sanity in a Server Component pulls client-only dependencies into RSC.
export const hasPortableTextContent = (value: unknown): boolean => {
  if (!Array.isArray(value) || value.length === 0) {
    return false;
  }

  const plainText = value.map(blockPlainText).join("");
  return normalizePortableText(plainText).length > 0;
};
