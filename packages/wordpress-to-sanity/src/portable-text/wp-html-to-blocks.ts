import type { PortableTextBlock } from "@sanity/types";

import {
  convertHtmlToBlocks,
  type WpHtmlToBlocksOptions,
} from "#/portable-text/wp-html-dom-walk";

export type { WpHtmlCustomBlockNode } from "#/portable-text/wp-html-dom-walk";
export type { WpHtmlToBlocksOptions };

const CAPTION_SHORTCODE_PATTERN =
  /\[caption\b[^\]]*\]([\s\S]*?)\[\/caption\]/gi;
const EMBED_SHORTCODE_PATTERN = /\[embed\b[^\]]*\]([\s\S]*?)\[\/embed\]/gi;
const IMG_TAG_PATTERN = /<img\b[^>]*\/?>/i;

// Escapes attribute delimiters only; `&` is left alone so entities already in
// the source text survive a single parser decode.
function escapeAttributeValue(value: string): string {
  return value
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function stripTags(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// WordPress `[caption]` wraps an image plus trailing caption text; rewrite to
// the inner <img> carrying the caption in a `data-wp-caption` attribute.
function rewriteCaptionShortcodes(html: string): string {
  return html.replace(CAPTION_SHORTCODE_PATTERN, (_match, inner: string) => {
    const imgTag = IMG_TAG_PATTERN.exec(inner)?.[0];
    if (imgTag === undefined) {
      return inner;
    }
    const caption = stripTags(inner.replace(imgTag, ""));
    if (caption.length === 0) {
      return imgTag;
    }
    return imgTag.replace(
      /\s*\/?>$/,
      ` data-wp-caption="${escapeAttributeValue(caption)}">`,
    );
  });
}

// `[embed]url[/embed]` is WordPress's oEmbed marker; rewrite to an iframe so
// the custom-block pipeline (video/social/embed) can classify the URL.
function rewriteEmbedShortcodes(html: string): string {
  return html.replace(EMBED_SHORTCODE_PATTERN, (_match, inner: string) => {
    const url = stripTags(inner);
    if (url.length === 0) {
      return "";
    }
    return `<iframe src="${escapeAttributeValue(url)}"></iframe>`;
  });
}

export function convertWpHtmlToBlocks(
  html: string,
  keyPrefix: string,
  options?: WpHtmlToBlocksOptions,
): PortableTextBlock[] {
  const preprocessed = rewriteEmbedShortcodes(rewriteCaptionShortcodes(html));
  return convertHtmlToBlocks(preprocessed, keyPrefix, options);
}
