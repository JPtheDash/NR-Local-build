export type ParagraphLikeBlock = Readonly<{
  _type: string;
  style?: string;
  listItem?: string;
}>;

export const isParagraphBlock = (block: ParagraphLikeBlock): boolean =>
  block._type === "block" &&
  !block.listItem &&
  (block.style === "normal" || block.style === "dropcap");
