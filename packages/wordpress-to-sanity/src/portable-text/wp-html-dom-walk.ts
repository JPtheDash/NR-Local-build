import parse from "html-dom-parser";
import type {
  PortableTextBlock,
  PortableTextObject,
  PortableTextSpan,
} from "@sanity/types";
import type { DOMNode, Element, Text } from "html-dom-parser";

type HtmlWalkNode = Element | Text;

import { derivePortableTextKey } from "#/deterministic-document-id";

const BLOCK_TAG_STYLES: Record<string, string> = {
  p: "normal",
  blockquote: "blockquote",
  h1: "h1",
  h2: "h2",
  h3: "h3",
  h4: "h4",
  h5: "h5",
  h6: "h6",
};

const TRANSPARENT_BLOCK_TAGS = new Set([
  "div",
  "section",
  "article",
  "main",
  "header",
  "footer",
  "body",
  "html",
  "figure",
  "figcaption",
]);

const SKIP_TAGS = new Set([
  "script",
  "style",
  "noscript",
  "iframe",
  "img",
  "svg",
  "form",
]);

// Block-level tags that a consumer may convert into a custom Portable Text
// object via `customBlockHandler`. Without a handler they remain skipped.
const CUSTOM_BLOCK_TAGS = new Set(["iframe", "img"]);

// Block tags offered to `customBlockHandler` first (e.g. a Twitter embed
// blockquote); when the handler declines they fall back to standard handling.
const CUSTOM_PROBE_TAGS = new Set(["blockquote"]);

export type WpHtmlCustomBlockNode = {
  tag: string;
  attribs: Record<string, string>;
  /** Hrefs of descendant anchors, in document order. */
  links: readonly string[];
  /** Whitespace-normalized concatenation of descendant text content. */
  text: string;
  key: string;
};

export type WpHtmlToBlocksOptions = {
  customBlockHandler?: (
    node: WpHtmlCustomBlockNode,
  ) => PortableTextObject | null;
  /** Map an inline element's CSS class to a Portable Text decorator (e.g. `{ highlight: "highlight" }`). */
  classDecorators?: Readonly<Record<string, string>>;
  /** Map a CSS class on an element within a block to a Portable Text block `style` (e.g. `{ drop: "dropcap" }`). */
  classBlockStyles?: Readonly<Record<string, string>>;
};

/** Inline tags that map directly to standard Portable Text decorators. */
const INLINE_MARK_TAGS: Readonly<Record<string, string>> = {
  strong: "strong",
  b: "strong",
  em: "em",
  i: "em",
  u: "underline",
  s: "strike-through",
  strike: "strike-through",
  del: "strike-through",
  code: "code",
};

type ListItemKind = "bullet" | "number";

type CustomBlockSourceNode = {
  tag: string;
  attribs: Record<string, string>;
  links: readonly string[];
  text: string;
};

type BlockSource = {
  style: string;
  listItem?: ListItemKind;
  nodes: HtmlWalkNode[];
  customNode?: CustomBlockSourceNode;
};

type InlineBuildContext = {
  keyPrefix: string;
  blockIndex: number;
  markDefs: PortableTextObject[];
  markIndex: number;
  spanIndex: number;
  classDecorators: Readonly<Record<string, string>>;
};

function isElement(node: HtmlWalkNode): node is Element {
  return node.type === "tag";
}

function isTextNode(node: HtmlWalkNode): node is Text {
  return node.type === "text";
}

function walkableChildren(element: Element): HtmlWalkNode[] {
  const nodes: HtmlWalkNode[] = [];
  for (const child of element.children) {
    if (child.type === "tag" || child.type === "text") {
      nodes.push(child);
    }
  }
  return nodes;
}

function elementName(node: Element): string {
  return node.name.toLowerCase();
}

function normalizedTextData(text: Text): string {
  return text.data.replace(/\s+/g, " ");
}

/** A run of 2+ newlines separates paragraphs (wpautop); a single newline is a soft break. */
const PARAGRAPH_BREAK_PATTERN = /(?:\r?\n){2,}/;

/**
 * Collapse horizontal whitespace to single spaces and normalize newlines, keeping
 * a single newline as a `"\n"` soft line break. Inter-element spaces are preserved.
 */
function normalizeInlineText(raw: string): string {
  return raw
    .replace(/\r\n?/g, "\n")
    .replace(/[^\S\n]+/g, " ")
    .replace(/\n{2,}/g, "\n");
}

function makeTextNode(data: string): Text {
  return { type: "text", data } as Text;
}

function hasTextContent(nodes: readonly HtmlWalkNode[]): boolean {
  for (const node of nodes) {
    if (isTextNode(node) && normalizedTextData(node).trim().length > 0) {
      return true;
    }
    if (isElement(node) && hasTextContent(walkableChildren(node))) {
      return true;
    }
  }
  return false;
}

function styleForBlockTag(tagName: string): string | undefined {
  return BLOCK_TAG_STYLES[tagName];
}

function descendantLinks(element: Element): string[] {
  const links: string[] = [];
  const walk = (nodes: readonly HtmlWalkNode[]): void => {
    for (const node of nodes) {
      if (!isElement(node)) {
        continue;
      }
      if (elementName(node) === "a") {
        const href = hrefFromAnchor(node);
        if (href !== undefined) {
          links.push(href);
        }
      }
      walk(walkableChildren(node));
    }
  };
  walk(walkableChildren(element));
  return links;
}

function descendantPlainText(element: Element): string {
  const parts: string[] = [];
  const walk = (nodes: readonly HtmlWalkNode[]): void => {
    for (const node of nodes) {
      if (isTextNode(node)) {
        parts.push(node.data);
        continue;
      }
      if (isElement(node)) {
        walk(walkableChildren(node));
      }
    }
  };
  walk(walkableChildren(element));
  return normalizeInlineText(parts.join("")).trim();
}

function customSourceNode(element: Element): CustomBlockSourceNode {
  return {
    tag: elementName(element),
    attribs: element.attribs,
    links: descendantLinks(element),
    text: descendantPlainText(element),
  };
}

function containsCustomElement(nodes: readonly HtmlWalkNode[]): boolean {
  for (const node of nodes) {
    if (!isElement(node)) {
      continue;
    }
    if (CUSTOM_BLOCK_TAGS.has(elementName(node))) {
      return true;
    }
    if (containsCustomElement(walkableChildren(node))) {
      return true;
    }
  }
  return false;
}

// Split a block's inline nodes around embedded custom elements (img, iframe)
// so each becomes its own custom BlockSource between the text segments.
function segmentedBlockSources(
  nodes: readonly HtmlWalkNode[],
  style: string,
  listItem?: ListItemKind,
): BlockSource[] {
  const withListItem = listItem !== undefined ? { listItem } : {};
  if (!containsCustomElement(nodes)) {
    return [{ style, ...withListItem, nodes: [...nodes] }];
  }
  const sources: BlockSource[] = [];
  let buffer: HtmlWalkNode[] = [];
  const flush = (): void => {
    if (hasTextContent(buffer)) {
      sources.push({ style, ...withListItem, nodes: buffer });
    }
    buffer = [];
  };
  const walk = (segmentNodes: readonly HtmlWalkNode[]): void => {
    for (const node of segmentNodes) {
      if (isElement(node) && CUSTOM_BLOCK_TAGS.has(elementName(node))) {
        flush();
        sources.push({
          style: "normal",
          nodes: [],
          customNode: customSourceNode(node),
        });
        continue;
      }
      // Unwrap inline wrappers (e.g. an anchor around an image) holding a
      // custom element; their inline marks don't survive the split.
      if (isElement(node) && containsCustomElement(walkableChildren(node))) {
        walk(walkableChildren(node));
        continue;
      }
      buffer.push(node);
    }
  };
  walk(nodes);
  flush();
  return sources;
}

function collectBlocksFromNodes(
  nodes: readonly HtmlWalkNode[],
  listItem?: ListItemKind,
): BlockSource[] {
  const blocks: BlockSource[] = [];
  let textBuffer: HtmlWalkNode[] = [];

  const flushTextBuffer = (): void => {
    const nodes = textBuffer;
    textBuffer = [];
    // Custom elements nested in inline content (e.g. a linked image between
    // raw text) still become their own blocks.
    if (containsCustomElement(nodes)) {
      blocks.push(...segmentedBlockSources(nodes, "normal", listItem));
      return;
    }
    if (!hasTextContent(nodes)) {
      return;
    }
    blocks.push({
      style: "normal",
      ...(listItem !== undefined ? { listItem } : {}),
      nodes,
    });
  };

  for (const node of nodes) {
    if (isTextNode(node)) {
      // Keep whitespace-only text nodes (inter-element spaces); flushTextBuffer
      // drops buffers with no real content, and edge whitespace is trimmed later.
      textBuffer.push(node);
      continue;
    }

    if (!isElement(node)) {
      continue;
    }

    const tag = elementName(node);

    if (CUSTOM_BLOCK_TAGS.has(tag)) {
      flushTextBuffer();
      blocks.push({
        style: "normal",
        nodes: [],
        customNode: customSourceNode(node),
      });
      continue;
    }

    if (SKIP_TAGS.has(tag)) {
      continue;
    }

    if (tag === "ul" || tag === "ol") {
      flushTextBuffer();
      const itemKind: ListItemKind = tag === "ul" ? "bullet" : "number";
      for (const child of walkableChildren(node)) {
        if (!isElement(child) || elementName(child) !== "li") {
          blocks.push(...collectBlocksFromNodes([child], itemKind));
          continue;
        }
        blocks.push(...blockSourceFromListItem(child, itemKind));
      }
      continue;
    }

    if (tag === "li") {
      flushTextBuffer();
      blocks.push(...blockSourceFromListItem(node, listItem ?? "bullet"));
      continue;
    }

    const blockStyle = styleForBlockTag(tag);
    if (blockStyle !== undefined) {
      flushTextBuffer();
      if (CUSTOM_PROBE_TAGS.has(tag)) {
        blocks.push({
          style: blockStyle,
          ...(listItem !== undefined ? { listItem } : {}),
          nodes: walkableChildren(node),
          customNode: customSourceNode(node),
        });
        continue;
      }
      blocks.push(
        ...segmentedBlockSources(walkableChildren(node), blockStyle, listItem),
      );
      continue;
    }

    if (TRANSPARENT_BLOCK_TAGS.has(tag)) {
      flushTextBuffer();
      blocks.push(...collectBlocksFromNodes(walkableChildren(node), listItem));
      continue;
    }

    textBuffer.push(node);
  }

  flushTextBuffer();
  return blocks;
}

function blockSourceFromListItem(
  li: Element,
  listItem: ListItemKind,
): BlockSource[] {
  const liChildren = walkableChildren(li);
  const soleChild = liChildren.length === 1 ? liChildren[0] : undefined;
  if (
    soleChild !== undefined &&
    isElement(soleChild) &&
    styleForBlockTag(elementName(soleChild)) === "normal"
  ) {
    return [
      {
        style: "normal",
        listItem,
        nodes: walkableChildren(soleChild),
      },
    ];
  }
  return collectBlocksFromNodes(liChildren, listItem);
}

function hrefFromAnchor(anchor: Element): string | undefined {
  const href = anchor.attribs.href;
  if (typeof href === "string" && href.length > 0) {
    return href;
  }
  return undefined;
}

function pushSpan(
  spans: PortableTextSpan[],
  ctx: InlineBuildContext,
  text: string,
  marks: string[],
): void {
  // Keep whitespace-only spans (inter-element spaces, soft breaks); only the
  // block's leading/trailing whitespace is trimmed afterwards.
  const normalized = normalizeInlineText(text);
  if (normalized.length === 0) {
    return;
  }
  const span: PortableTextSpan = {
    _type: "span",
    _key: derivePortableTextKey(
      ctx.keyPrefix,
      "block",
      String(ctx.blockIndex),
      "span",
      String(ctx.spanIndex),
    ),
    text: normalized,
  };
  ctx.spanIndex += 1;
  if (marks.length > 0) {
    span.marks = [...marks];
  }
  spans.push(span);
}

// The block `style` for the first element (depth-first) carrying a mapped class,
// or undefined. Lets a class on content inside a block drive the block's style.
function blockStyleFromNodes(
  nodes: readonly HtmlWalkNode[],
  classBlockStyles: Readonly<Record<string, string>>,
): string | undefined {
  for (const node of nodes) {
    if (!isElement(node)) {
      continue;
    }
    const classAttr = node.attribs.class;
    if (typeof classAttr === "string") {
      for (const className of classAttr.split(/\s+/)) {
        const style = classBlockStyles[className];
        if (style !== undefined) {
          return style;
        }
      }
    }
    const nested = blockStyleFromNodes(
      walkableChildren(node),
      classBlockStyles,
    );
    if (nested !== undefined) {
      return nested;
    }
  }
  return undefined;
}

function decoratorsFromClass(
  node: Element,
  classDecorators: Readonly<Record<string, string>>,
): string[] {
  const classAttr = node.attribs.class;
  if (typeof classAttr !== "string") {
    return [];
  }
  const decorators: string[] = [];
  for (const className of classAttr.split(/\s+/)) {
    const decorator = classDecorators[className];
    if (decorator !== undefined) {
      decorators.push(decorator);
    }
  }
  return decorators;
}

function trimEdgeWhitespace(
  spans: readonly PortableTextSpan[],
): PortableTextSpan[] {
  if (spans.length === 0) {
    return [...spans];
  }
  const first = spans[0]!;
  first.text = first.text.replace(/^[ \n]+/, "");
  const last = spans[spans.length - 1]!;
  last.text = last.text.replace(/[ \n]+$/, "");
  return spans.filter((span) => span.text.length > 0);
}

function spansFromNodes(
  nodes: readonly HtmlWalkNode[],
  ctx: InlineBuildContext,
): PortableTextSpan[] {
  const spans: PortableTextSpan[] = [];

  const walk = (
    inlineNodes: readonly HtmlWalkNode[],
    marks: string[],
  ): void => {
    for (const node of inlineNodes) {
      if (isTextNode(node)) {
        pushSpan(spans, ctx, node.data, marks);
        continue;
      }

      if (!isElement(node)) {
        continue;
      }

      const tag = elementName(node);
      if (SKIP_TAGS.has(tag)) {
        continue;
      }

      if (tag === "br") {
        continue;
      }

      const nextMarks = [
        ...marks,
        ...decoratorsFromClass(node, ctx.classDecorators),
      ];

      const tagMark = INLINE_MARK_TAGS[tag];
      if (tagMark !== undefined) {
        nextMarks.push(tagMark);
      }

      if (tag === "a") {
        const href = hrefFromAnchor(node);
        if (href !== undefined) {
          const linkMarkId = derivePortableTextKey(
            ctx.keyPrefix,
            "block",
            String(ctx.blockIndex),
            "mark",
            String(ctx.markIndex),
          );
          ctx.markIndex += 1;
          ctx.markDefs.push({
            _type: "link",
            _key: linkMarkId,
            href,
          });
          nextMarks.push(linkMarkId);
        }
      }

      walk(walkableChildren(node), nextMarks);
    }
  };

  walk(nodes, []);
  return trimEdgeWhitespace(spans);
}

function splitNodesOnBreaks(nodes: readonly HtmlWalkNode[]): HtmlWalkNode[][] {
  const parts: HtmlWalkNode[][] = [[]];

  const startNewPart = (): void => {
    if (hasTextContent(parts.at(-1) ?? [])) {
      parts.push([]);
    }
  };
  const pushNode = (node: HtmlWalkNode): void => {
    parts[parts.length - 1]!.push(node);
  };

  for (const node of nodes) {
    if (isElement(node) && elementName(node) === "br") {
      startNewPart();
      continue;
    }

    // A blank line (2+ newlines) in raw text is a paragraph boundary; the text
    // around it stays inline (single newlines are handled later as soft breaks).
    if (isTextNode(node) && PARAGRAPH_BREAK_PATTERN.test(node.data)) {
      const segments = node.data.split(PARAGRAPH_BREAK_PATTERN);
      segments.forEach((segment, index) => {
        if (index > 0) {
          startNewPart();
        }
        if (segment.length > 0) {
          pushNode(makeTextNode(segment));
        }
      });
      continue;
    }

    pushNode(node);
  }

  return parts.filter((part) => hasTextContent(part));
}

function portableTextBlocksFromSources(
  sources: readonly BlockSource[],
  keyPrefix: string,
  options: WpHtmlToBlocksOptions,
): PortableTextBlock[] {
  const {
    customBlockHandler,
    classDecorators = {},
    classBlockStyles = {},
  } = options;
  const blocks: PortableTextBlock[] = [];
  let blockIndex = 0;

  for (const source of sources) {
    if (source.customNode !== undefined) {
      const key = derivePortableTextKey(keyPrefix, "block", String(blockIndex));
      const custom =
        customBlockHandler === undefined
          ? null
          : customBlockHandler({
              tag: source.customNode.tag,
              attribs: source.customNode.attribs,
              links: source.customNode.links,
              text: source.customNode.text,
              key,
            });
      if (custom !== null) {
        blocks.push({ ...custom, _key: key } as unknown as PortableTextBlock);
        blockIndex += 1;
        continue;
      }
      // Probe sources (e.g. blockquote) carry their children and fall back to
      // standard block handling when declined; pure custom nodes are dropped.
      if (source.nodes.length === 0) {
        continue;
      }
    }

    const nodeGroups = splitNodesOnBreaks(source.nodes);
    for (const nodes of nodeGroups) {
      const ctx: InlineBuildContext = {
        keyPrefix,
        blockIndex,
        markDefs: [],
        markIndex: 0,
        spanIndex: 0,
        classDecorators,
      };
      const children = spansFromNodes(nodes, ctx);
      if (children.length === 0) {
        continue;
      }
      const block: PortableTextBlock = {
        _type: "block",
        _key: derivePortableTextKey(keyPrefix, "block", String(blockIndex)),
        style: blockStyleFromNodes(nodes, classBlockStyles) ?? source.style,
        children,
      };
      if (source.listItem !== undefined) {
        block.listItem = source.listItem;
      }
      if (ctx.markDefs.length > 0) {
        block.markDefs = ctx.markDefs;
      }
      blocks.push(block);
      blockIndex += 1;
    }
  }

  return blocks;
}

function domNodesToWalkNodes(nodes: readonly DOMNode[]): HtmlWalkNode[] {
  const result: HtmlWalkNode[] = [];
  for (const node of nodes) {
    if (node.type === "tag" || node.type === "text") {
      result.push(node);
    }
  }
  return result;
}

export function convertHtmlToBlocks(
  html: string,
  keyPrefix: string,
  options?: WpHtmlToBlocksOptions,
): PortableTextBlock[] {
  const trimmed = html.trim();
  if (trimmed.length === 0) {
    return [];
  }
  const roots = parse(trimmed);
  const sources = collectBlocksFromNodes(domNodesToWalkNodes(roots));
  return portableTextBlocksFromSources(sources, keyPrefix, options ?? {});
}
