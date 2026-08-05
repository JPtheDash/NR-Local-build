import { PDFDocument } from "pdf-lib";

import type {
  PdfBundleArticleDoc,
  PdfBundleBodyBlock,
} from "@/lib/pdf-bundle/bundle-articles";
import type { ArticleSection } from "@/lib/pdf-bundle/render/bundle-html";
import { renderBundleChunkHtml } from "@/lib/pdf-bundle/render/bundle-html";
import {
  resolveEmbedResources,
  resolveHeroImages,
} from "@/lib/pdf-bundle/render/embed-resources";
import { getFontFaceCss } from "@/lib/pdf-bundle/render/font-css";
import { createChromiumPrinter } from "@/lib/pdf-bundle/render/print-with-chromium";

type BundleChunk =
  | { kind: "doc"; sections: ArticleSection[]; includeCover: boolean }
  | { kind: "embed"; fileUrl: string };

const EMBED_PDF_TIMEOUT_MS = 10_000;
const MAX_EMBED_PDF_BYTES = 25_000_000;

const isSpliceablePdfEmbed = (
  block: PdfBundleBodyBlock,
): block is Extract<PdfBundleBodyBlock, { _type: "pdfEmbed" }> & {
  fileUrl: string;
} => block._type === "pdfEmbed" && block.fileUrl != null;

// Splits the bundle into printable documents interleaved with pdfEmbed files,
// so an embedded PDF's actual pages appear inline where the embed sits in the
// article body. Each split closes the running document chunk mid-article and
// reopens a continuation section after the embed.
export function buildBundleChunks(
  articles: PdfBundleArticleDoc[],
): BundleChunk[] {
  const chunks: BundleChunk[] = [];
  let sections: ArticleSection[] = [];

  const closeDocChunk = () => {
    if (sections.length > 0) {
      chunks.push({
        kind: "doc",
        sections,
        includeCover: chunks.length === 0,
      });
      sections = [];
    }
  };

  for (const article of articles) {
    let current: ArticleSection = { article, blocks: [], isStart: true };
    const bodyBlocks = article.bodyCopy ?? [];

    for (const block of bodyBlocks) {
      // The link card for the embed stays in the flowing text; its pages are
      // spliced immediately after.
      current.blocks.push(block);

      if (isSpliceablePdfEmbed(block)) {
        sections.push(current);
        closeDocChunk();
        chunks.push({ kind: "embed", fileUrl: block.fileUrl });
        current = { article, blocks: [], isStart: false };
      }
    }

    if (current.isStart || current.blocks.length > 0) {
      sections.push(current);
    }
  }

  closeDocChunk();

  if (chunks.length === 0) {
    chunks.push({ kind: "doc", sections: [], includeCover: true });
  }

  return chunks;
}

async function fetchEmbedPdfBytes(fileUrl: string): Promise<Uint8Array | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), EMBED_PDF_TIMEOUT_MS);

  try {
    const response = await fetch(fileUrl, { signal: controller.signal });
    if (!response.ok) {
      return null;
    }
    const bytes = await response.arrayBuffer();
    if (bytes.byteLength > MAX_EMBED_PDF_BYTES) {
      return null;
    }
    return new Uint8Array(bytes);
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function appendPdfPages(
  merged: PDFDocument,
  bytes: Uint8Array,
): Promise<boolean> {
  try {
    const source = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const pages = await merged.copyPages(source, source.getPageIndices());
    for (const page of pages) {
      merged.addPage(page);
    }
    return true;
  } catch {
    return false;
  }
}

export type RenderBundlePdfOptions = Readonly<{
  articles: PdfBundleArticleDoc[];
  siteUrl: string;
  generatedAt: string;
}>;

/**
 * Renders the full bundle PDF: cover, every article's body, embed cards, and
 * pdfEmbed pages spliced inline. Document chunks are printed by headless
 * Chromium from HTML that loads the licensed webfonts via @font-face. A
 * broken or oversized embedded PDF degrades to its link card instead of
 * failing the bundle.
 */
export async function renderBundlePdf({
  articles,
  siteUrl,
  generatedAt,
}: RenderBundlePdfOptions): Promise<Buffer> {
  const [resources, heroImages, fontFaceCss] = await Promise.all([
    resolveEmbedResources(articles),
    resolveHeroImages(articles),
    getFontFaceCss(),
  ]);
  const chunks = buildBundleChunks(articles);

  const merged = await PDFDocument.create();
  const printer = await createChromiumPrinter();

  try {
    for (const chunk of chunks) {
      if (chunk.kind === "doc") {
        const html = renderBundleChunkHtml({
          sections: chunk.sections,
          coverArticles: chunk.includeCover ? articles : undefined,
          resources,
          heroImages,
          siteUrl,
          generatedAt,
          fontFaceCss,
        });
        const buffer = await printer.printToPdf(html, siteUrl);
        const appended = await appendPdfPages(merged, new Uint8Array(buffer));
        if (!appended) {
          throw new Error("Failed to append a rendered bundle chunk.");
        }
      } else {
        const bytes = await fetchEmbedPdfBytes(chunk.fileUrl);
        if (bytes != null) {
          // Failure is tolerated: the embed's link card already rendered.
          await appendPdfPages(merged, bytes);
        }
      }
    }
  } finally {
    try {
      await printer.close();
    } catch {
      // Best-effort: a leaked browser exits with the function instance.
    }
  }

  return Buffer.from(await merged.save());
}
