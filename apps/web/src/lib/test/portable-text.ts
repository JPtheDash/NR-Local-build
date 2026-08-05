import type { PortableTextBlock } from "@portabletext/react";

/**
 * Builds a single-paragraph Portable Text value from a plain string. For use in
 * stories, mocks, and tests where a realistic dek/body value is needed.
 */
export const singleBlockPortableText = (text: string): PortableTextBlock[] => [
  {
    _type: "block",
    _key: "block-0",
    style: "normal",
    markDefs: [],
    children: [{ _type: "span", _key: "span-0", text, marks: [] }],
  },
];
