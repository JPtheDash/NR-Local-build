import type { AnfTextFormat } from "./anf-types";
import type {
  PortableTextChild,
  PortableTextMarkDef,
  PortableTextSpan,
  PortableTextTextBlock,
} from "./input-types";

// Protocols Apple News accepts inside ANF HTML links.
const ALLOWED_LINK_PATTERN = /^(https?:|mailto:|#)/i;

const DECORATOR_TAGS = new Map([
  ["strong", "strong"],
  ["em", "em"],
  ["code", "code"],
  ["strike-through", "s"],
]);

export const escapeHtml = (text: string): string =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

// Characters ANF markdown treats as formatting; escaped so body text renders literally.
const MARKDOWN_SPECIALS = /[\\`*_[\]#!]/g;

export const escapeMarkdown = (text: string): string =>
  text.replaceAll(MARKDOWN_SPECIALS, String.raw`\$&`);

export const isPortableTextSpan = (
  child: PortableTextChild,
): child is PortableTextSpan =>
  child._type === "span" &&
  typeof (child as PortableTextSpan).text === "string";

const resolveLinkHref = (
  mark: string,
  markDefs: PortableTextMarkDef[],
): string | undefined => {
  const definition = markDefs.find((def) => def._key === mark);
  if (
    definition?._type === "link" &&
    typeof definition.href === "string" &&
    ALLOWED_LINK_PATTERN.test(definition.href)
  ) {
    return definition.href;
  }
  return undefined;
};

const spanToHtml = (
  span: PortableTextSpan,
  markDefs: PortableTextMarkDef[],
): string => {
  let html = escapeHtml(span.text);
  for (const mark of span.marks ?? []) {
    const tag = DECORATOR_TAGS.get(mark);
    if (tag !== undefined) {
      html = `<${tag}>${html}</${tag}>`;
      continue;
    }
    const href = resolveLinkHref(mark, markDefs);
    if (href !== undefined) {
      html = `<a href="${escapeHtml(href)}">${html}</a>`;
    }
  }
  return html;
};

const spanToMarkdown = (
  span: PortableTextSpan,
  markDefs: PortableTextMarkDef[],
): string => {
  let text = escapeMarkdown(span.text);
  for (const mark of span.marks ?? []) {
    if (mark === "strong") {
      text = `**${text}**`;
      continue;
    }
    if (mark === "em") {
      text = `_${text}_`;
      continue;
    }
    const href = resolveLinkHref(mark, markDefs);
    if (href !== undefined) {
      text = `[${text}](${href})`;
    }
  }
  return text;
};

export const blockToInlineHtml = (block: PortableTextTextBlock): string =>
  block.children
    .filter((child) => isPortableTextSpan(child))
    .map((span) => spanToHtml(span, block.markDefs ?? []))
    .join("");

export const blockToInlineMarkdown = (block: PortableTextTextBlock): string =>
  block.children
    .filter((child) => isPortableTextSpan(child))
    .map((span) => spanToMarkdown(span, block.markDefs ?? []))
    .join("");

export const blockToPlainText = (block: PortableTextTextBlock): string =>
  block.children
    .filter((child) => isPortableTextSpan(child))
    .map((span) => span.text)
    .join("");

export const blocksToHtmlParagraph = (block: PortableTextTextBlock): string =>
  `<p>${blockToInlineHtml(block)}</p>`;

export const renderTextBlock = (
  block: PortableTextTextBlock,
  format: AnfTextFormat,
): string =>
  format === "html"
    ? blocksToHtmlParagraph(block)
    : blockToInlineMarkdown(block);

const renderHtmlListLevel = (
  items: PortableTextTextBlock[],
  level: number,
): string => {
  const tag = items[0]?.listItem === "number" ? "ol" : "ul";
  let html = `<${tag}>`;
  let index = 0;
  while (index < items.length) {
    const itemLevel = items[index]?.level ?? 1;
    if (itemLevel > level) {
      const start = index;
      while (index < items.length && (items[index]?.level ?? 1) > level) {
        index += 1;
      }
      const nested = renderHtmlListLevel(items.slice(start, index), level + 1);
      html = html.endsWith("</li>")
        ? `${html.slice(0, -5)}${nested}</li>`
        : `${html}<li>${nested}</li>`;
    } else {
      const item = items[index];
      if (item !== undefined) {
        html += `<li>${blockToInlineHtml(item)}</li>`;
      }
      index += 1;
    }
  }
  return `${html}</${tag}>`;
};

export const listRunToHtml = (blocks: PortableTextTextBlock[]): string =>
  renderHtmlListLevel(blocks, 1);

export const listRunToMarkdown = (blocks: PortableTextTextBlock[]): string => {
  const counters = new Map<number, number>();
  return blocks
    .map((block) => {
      const level = block.level ?? 1;
      for (const key of [...counters.keys()].filter((entry) => entry > level)) {
        counters.delete(key);
      }
      const ordinal = (counters.get(level) ?? 0) + 1;
      counters.set(level, ordinal);
      const marker = block.listItem === "number" ? `${ordinal}. ` : "- ";
      return `${"    ".repeat(level - 1)}${marker}${blockToInlineMarkdown(block)}`;
    })
    .join("\n");
};

export const renderListRun = (
  blocks: PortableTextTextBlock[],
  format: AnfTextFormat,
): string =>
  format === "html" ? listRunToHtml(blocks) : listRunToMarkdown(blocks);
