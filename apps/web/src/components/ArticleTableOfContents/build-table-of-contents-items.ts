import type { ArticleBodyValue } from "@/components/ArticleBody/ArticleBody";
import type { TableOfContentsLink } from "@/components/ui/table-of-contents/table-of-contents-types";
import { getHeadingAnchorId } from "@/lib/articles/heading-anchor-id";

type HeadingBlock = Extract<ArticleBodyValue[number], { _type: "block" }>;
type SectionLink = Extract<TableOfContentsLink, { type: "section" }>;

const isHeadingBlock = (
  block: ArticleBodyValue[number],
  style: "h2" | "h3",
): block is HeadingBlock => block._type === "block" && block.style === style;

const getBlockText = (block: HeadingBlock): string =>
  (block.children ?? []).map((child) => child.text ?? "").join("");

const getBlockHref = (block: HeadingBlock): string =>
  `#${getHeadingAnchorId(block._key)}`;

const appendLeafToLastSection = (
  sections: readonly SectionLink[],
  leaf: TableOfContentsLink,
): readonly SectionLink[] => {
  const parent = sections.at(-1);
  if (!parent) {
    return sections;
  }
  return [
    ...sections.slice(0, -1),
    { ...parent, items: [...parent.items, leaf] },
  ];
};

export const buildTableOfContentsItems = (
  bodyCopy: ArticleBodyValue | null | undefined,
): readonly TableOfContentsLink[] =>
  (bodyCopy ?? []).reduce<readonly SectionLink[]>((sections, block) => {
    if (isHeadingBlock(block, "h2")) {
      const label = getBlockText(block);
      if (label.length === 0) {
        return sections;
      }
      return [
        ...sections,
        { type: "section", label, href: getBlockHref(block), items: [] },
      ];
    }

    if (isHeadingBlock(block, "h3")) {
      const label = getBlockText(block);
      if (label.length === 0) {
        return sections;
      }
      return appendLeafToLastSection(sections, {
        type: "leaf",
        label,
        href: getBlockHref(block),
      });
    }

    return sections;
  }, []);
