export type SemanticHeadingTag = "h2" | "h3" | "h4" | "h5" | "h6";

const headingTagOrder: readonly SemanticHeadingTag[] = [
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
];

export const resolveChildHeadingTag = (
  tag: SemanticHeadingTag,
): SemanticHeadingTag =>
  headingTagOrder[
    Math.min(headingTagOrder.indexOf(tag) + 1, headingTagOrder.length - 1)
  ];
