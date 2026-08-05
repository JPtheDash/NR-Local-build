import { personDisplayName } from "@nr/sanity/lib/person/person-display-name";
// The bare react-dom/server specifier is banned from route-reachable code by
// Next's bundler; the edge entry exposes the same static-markup renderer.
import { renderToStaticMarkup } from "react-dom/server.edge";

import type {
  PdfBundleArticleDoc,
  PdfBundleBodyBlock,
} from "@/lib/pdf-bundle/bundle-articles";
import type {
  EmbedResources,
  HeroImages,
  SocialEmbedResource,
  VideoEmbedResource,
} from "@/lib/pdf-bundle/render/embed-resources";
import {
  MONUMENT_GROTESK,
  TIEMPOS_HEADLINE,
  TIEMPOS_TEXT,
} from "@/lib/pdf-bundle/render/font-css";

export type ArticleSection = Readonly<{
  article: PdfBundleArticleDoc;
  blocks: PdfBundleBodyBlock[];
  // False for the continuation of an article split around a spliced pdfEmbed.
  isStart: boolean;
}>;

export type BundleChunkHtmlProps = Readonly<{
  sections: ArticleSection[];
  // The full bundle contents; rendered only when the chunk carries the cover.
  coverArticles?: PdfBundleArticleDoc[];
  resources: EmbedResources;
  heroImages: HeroImages;
  siteUrl: string;
  generatedAt: string;
  fontFaceCss: string;
}>;

const PRINT_CSS = `
* { margin: 0; padding: 0; box-sizing: border-box; }
body {
  font-family: "${TIEMPOS_TEXT}", serif;
  font-size: 11pt;
  line-height: 1.5;
  color: #1a1a1a;
}
a { color: #1a4d8f; text-decoration: underline; }
[data-part="cover"] { break-after: page; }
[data-part="cover-title"] {
  font-family: "${TIEMPOS_HEADLINE}", serif;
  font-size: 28pt;
  line-height: 1.2;
  font-weight: 400;
  margin-bottom: 8pt;
}
[data-part="cover-subtitle"] {
  font-family: "${MONUMENT_GROTESK}", sans-serif;
  font-size: 10pt;
  color: #666666;
  margin-bottom: 24pt;
}
[data-part="cover-item"] { margin-bottom: 10pt; }
[data-part="cover-item-title"] {
  font-family: "${TIEMPOS_HEADLINE}", serif;
  font-size: 13pt;
  font-weight: 400;
}
[data-part="cover-item-byline"] {
  font-family: "${MONUMENT_GROTESK}", sans-serif;
  font-size: 9pt;
  color: #666666;
}
[data-part="article-start"] { break-before: page; }
[data-part="article-title"] {
  font-family: "${TIEMPOS_HEADLINE}", serif;
  font-size: 22pt;
  line-height: 1.2;
  font-weight: 400;
  margin-bottom: 6pt;
}
[data-part="article-meta"] {
  font-family: "${MONUMENT_GROTESK}", sans-serif;
  font-size: 9pt;
  color: #666666;
  margin-bottom: 4pt;
}
[data-part="article-dek"] {
  font-size: 12pt;
  font-style: italic;
  color: #666666;
  margin-bottom: 14pt;
}
[data-part="hero-image"] {
  width: 100%;
  max-height: 280pt;
  object-fit: cover;
  margin: 4pt 0 12pt;
  border-radius: 2pt;
}
p { margin-bottom: 8pt; }
h1, h2, h3, h4 { font-family: "${TIEMPOS_HEADLINE}", serif; font-weight: 400; }
h1 { font-size: 18pt; margin: 10pt 0; }
h2 { font-size: 16pt; margin: 9pt 0; }
h3 { font-size: 14pt; margin: 8pt 0; }
h4 { font-size: 12pt; margin: 7pt 0; }
blockquote {
  font-style: italic;
  border-left: 2pt solid #cccccc;
  padding-left: 10pt;
  margin: 8pt 0;
}
ol, ul { margin: 0 0 8pt 18pt; }
li { margin-bottom: 4pt; }
[data-part="card"] {
  background-color: #f5f5f5;
  border: 1pt solid #cccccc;
  border-radius: 4pt;
  padding: 10pt;
  margin: 10pt 0;
  break-inside: avoid;
}
[data-part="card-label"] {
  font-family: "${MONUMENT_GROTESK}", sans-serif;
  font-size: 7pt;
  font-weight: 500;
  color: #666666;
  text-transform: uppercase;
  margin-bottom: 4pt;
}
[data-part="card-title"] {
  font-family: "${MONUMENT_GROTESK}", sans-serif;
  font-size: 10pt;
  font-weight: 500;
  margin-bottom: 4pt;
}
[data-part="card-body"] { font-size: 10pt; margin-bottom: 4pt; }
[data-part="card-link"] {
  font-family: "${MONUMENT_GROTESK}", sans-serif;
  font-size: 8pt;
  word-break: break-all;
}
[data-part="thumbnail"] { width: 240pt; margin-bottom: 6pt; border-radius: 2pt; display: block; }
`;

type TextBlock = Extract<PdfBundleBodyBlock, { _type: "block" }>;
type TextSpan = NonNullable<TextBlock["children"]>[number];
type MarkDef = NonNullable<TextBlock["markDefs"]>[number];

const InlineSpan = ({
  span,
  markDefs,
}: Readonly<{ span: TextSpan; markDefs: MarkDef[] }>) => {
  const marks = span.marks ?? [];
  const linkHref = marks
    .map((mark) => {
      const definition = markDefs.find((def) => def._key === mark);
      return definition?._type === "link" ? definition.href : undefined;
    })
    .find((href) => href != null);

  let content = <>{span.text ?? ""}</>;
  if (marks.includes("strong")) {
    content = <strong>{content}</strong>;
  }
  if (marks.includes("em")) {
    content = <em>{content}</em>;
  }
  if (marks.includes("underline") && linkHref == null) {
    content = <u>{content}</u>;
  }

  if (linkHref != null) {
    return <a href={linkHref}>{content}</a>;
  }
  return content;
};

const SpanList = ({ block }: Readonly<{ block: TextBlock }>) => {
  const markDefs = block.markDefs ?? [];
  return (
    <>
      {(block.children ?? []).map((span) => (
        <InlineSpan key={span._key} span={span} markDefs={markDefs} />
      ))}
    </>
  );
};

const TextBlockView = ({ block }: Readonly<{ block: TextBlock }>) => {
  switch (block.style) {
    case "h1":
      return (
        <h1>
          <SpanList block={block} />
        </h1>
      );
    case "h2":
      return (
        <h2>
          <SpanList block={block} />
        </h2>
      );
    case "h3":
      return (
        <h3>
          <SpanList block={block} />
        </h3>
      );
    case "h4":
      return (
        <h4>
          <SpanList block={block} />
        </h4>
      );
    case "blockquote":
      return (
        <blockquote>
          <SpanList block={block} />
        </blockquote>
      );
    default:
      return (
        <p>
          <SpanList block={block} />
        </p>
      );
  }
};

const VideoEmbedCard = ({
  url,
  resource,
  label,
}: Readonly<{
  url: string;
  resource: VideoEmbedResource | undefined;
  label: string;
}>) => (
  <div data-part="card">
    <div data-part="card-label">{label}</div>
    {resource?.thumbnailDataUri != null && (
      // eslint-disable-next-line @next/next/no-img-element -- printed HTML has no next/image runtime
      <img data-part="thumbnail" src={resource.thumbnailDataUri} alt="" />
    )}
    {resource?.title != null && (
      <div data-part="card-title">{`▶ ${resource.title}`}</div>
    )}
    <a data-part="card-link" href={url}>
      {url}
    </a>
  </div>
);

const SocialEmbedCard = ({
  url,
  resource,
  label,
}: Readonly<{
  url: string;
  resource: SocialEmbedResource | undefined;
  label: string;
}>) => (
  <div data-part="card">
    <div data-part="card-label">{resource?.platformName ?? label}</div>
    {resource != null && (
      <div data-part="card-body">{`“${resource.text}”`}</div>
    )}
    {resource?.authorName != null && (
      <div data-part="card-title">{`— ${resource.authorName}`}</div>
    )}
    <a data-part="card-link" href={url}>
      {url}
    </a>
  </div>
);

const LinkCard = ({
  href,
  title,
  label,
}: Readonly<{ href: string; title?: string | null; label: string }>) => (
  <div data-part="card">
    <div data-part="card-label">{label}</div>
    {title != null && <div data-part="card-title">{title}</div>}
    <a data-part="card-link" href={href}>
      {href}
    </a>
  </div>
);

const embedBlockHref = (embed: string | undefined): string | undefined => {
  if (embed == null) {
    return undefined;
  }
  const srcMatch = /src\s*=\s*["']([^"']+)["']/i.exec(embed);
  const candidate = srcMatch?.[1] ?? embed.trim();
  return /^https?:\/\//i.test(candidate) ? candidate : undefined;
};

const VideoEmbedBlock = ({
  block,
  resources,
}: Readonly<{
  block: Extract<PdfBundleBodyBlock, { _type: "videoEmbed" }>;
  resources: EmbedResources;
}>) => {
  if (block.url == null) {
    return null;
  }
  const resource = resources.get(block._key);
  return (
    <VideoEmbedCard
      url={block.url}
      resource={resource?.type === "video" ? resource : undefined}
      label="Video"
    />
  );
};

const SocialEmbedBlock = ({
  block,
  resources,
}: Readonly<{
  block: Extract<PdfBundleBodyBlock, { _type: "socialEmbed" }>;
  resources: EmbedResources;
}>) => {
  if (block.url == null) {
    return null;
  }
  const resource = resources.get(block._key);
  return (
    <SocialEmbedCard
      url={block.url}
      resource={resource?.type === "social" ? resource : undefined}
      label="Social post"
    />
  );
};

const PdfEmbedBlock = ({
  block,
}: Readonly<{ block: Extract<PdfBundleBodyBlock, { _type: "pdfEmbed" }> }>) => {
  const href = block.fileUrl ?? block.scribdUrl;
  if (href == null) {
    return null;
  }
  return (
    <LinkCard
      href={href}
      title={block.title ?? block.fileName}
      label="Document"
    />
  );
};

const GenericEmbedBlock = ({
  block,
}: Readonly<{
  block: Extract<PdfBundleBodyBlock, { _type: "embedBlock" }>;
}>) => {
  const href = embedBlockHref(block.embed);
  if (href == null) {
    return null;
  }
  return <LinkCard href={href} title={block.title} label="Embed" />;
};

const BodyBlockView = ({
  block,
  resources,
}: Readonly<{ block: PdfBundleBodyBlock; resources: EmbedResources }>) => {
  switch (block._type) {
    case "block":
      return <TextBlockView block={block} />;
    case "videoEmbed":
      return <VideoEmbedBlock block={block} resources={resources} />;
    case "socialEmbed":
      return <SocialEmbedBlock block={block} resources={resources} />;
    case "pdfEmbed":
      return <PdfEmbedBlock block={block} />;
    case "embedBlock":
      return <GenericEmbedBlock block={block} />;
    case "pullQuote":
      return null;
    case "inlineImage":
      return null;
    case "imageGallery":
      return null;
  }
};

type BlockSegment =
  | { kind: "single"; key: string; block: PdfBundleBodyBlock }
  | {
      kind: "list";
      key: string;
      listType: "bullet" | "number";
      items: TextBlock[];
    };

const listTypeOf = (block: PdfBundleBodyBlock): "bullet" | "number" | null => {
  if (block._type !== "block" || block.listItem == null) {
    return null;
  }
  return block.listItem === "number" ? "number" : "bullet";
};

// Consecutive list items of the same type become one <ol>/<ul>, so numbering
// restarts whenever any other block interrupts the list.
const groupBlockSegments = (blocks: PdfBundleBodyBlock[]): BlockSegment[] => {
  const segments: BlockSegment[] = [];

  for (const block of blocks) {
    const listType = listTypeOf(block);
    const last = segments.at(-1);

    if (listType == null) {
      segments.push({ kind: "single", key: block._key, block });
    } else if (
      last?.kind === "list" &&
      last.listType === listType &&
      block._type === "block"
    ) {
      last.items.push(block);
    } else if (block._type === "block") {
      segments.push({
        kind: "list",
        key: block._key,
        listType,
        items: [block],
      });
    }
  }

  return segments;
};

const ListSegment = ({
  segment,
}: Readonly<{ segment: Extract<BlockSegment, { kind: "list" }> }>) => {
  const items = segment.items.map((item) => (
    <li
      key={item._key}
      style={{ marginLeft: `${((item.level ?? 1) - 1) * 14}pt` }}
    >
      <SpanList block={item} />
    </li>
  ));

  if (segment.listType === "number") {
    return <ol>{items}</ol>;
  }
  return <ul>{items}</ul>;
};

const bylineText = (article: PdfBundleArticleDoc): string | null => {
  const names = (article.authors ?? [])
    .map((author) => personDisplayName(author))
    .filter((name) => name.length > 0);
  if (names.length > 0) {
    return names.join(", ");
  }
  return article.customByline;
};

const formatPublicationDate = (isoDate: string | null): string | null => {
  if (isoDate == null) {
    return null;
  }
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return new Intl.DateTimeFormat("en-US", { dateStyle: "long" }).format(parsed);
};

const articleUrl = (siteUrl: string, slug: string | null): string | null =>
  slug == null ? null : `${siteUrl}/article/${slug}`;

const ArticleHeader = ({
  article,
  heroImageDataUri,
  siteUrl,
}: Readonly<{
  article: PdfBundleArticleDoc;
  heroImageDataUri: string | undefined;
  siteUrl: string;
}>) => {
  const byline = bylineText(article);
  const date = formatPublicationDate(article.publicationDate);
  const url = articleUrl(siteUrl, article.slug);

  return (
    <header>
      <div data-part="article-title">{article.title ?? "Untitled"}</div>
      {(byline != null || date != null) && (
        <div data-part="article-meta">
          {[byline == null ? null : `By ${byline}`, date]
            .filter((part) => part != null)
            .join("  ·  ")}
        </div>
      )}
      {url != null && (
        <div data-part="article-meta">
          <a href={url}>{url}</a>
        </div>
      )}
      {heroImageDataUri != null && (
        // eslint-disable-next-line @next/next/no-img-element -- printed HTML has no next/image runtime
        <img data-part="hero-image" src={heroImageDataUri} alt="" />
      )}
      {article.summaryDek.length > 0 && (
        <div data-part="article-dek">{article.summaryDek}</div>
      )}
    </header>
  );
};

const SectionView = ({
  section,
  breakBefore,
  resources,
  heroImages,
  siteUrl,
}: Readonly<{
  section: ArticleSection;
  breakBefore: boolean;
  resources: EmbedResources;
  heroImages: HeroImages;
  siteUrl: string;
}>) => (
  <section data-part={breakBefore ? "article-start" : undefined}>
    {section.isStart && (
      <ArticleHeader
        article={section.article}
        heroImageDataUri={heroImages.get(section.article._id)}
        siteUrl={siteUrl}
      />
    )}
    {groupBlockSegments(section.blocks).map((segment) =>
      segment.kind === "list" ? (
        <ListSegment key={segment.key} segment={segment} />
      ) : (
        <BodyBlockView
          key={segment.key}
          block={segment.block}
          resources={resources}
        />
      ),
    )}
  </section>
);

const CoverPage = ({
  coverArticles,
  siteUrl,
  generatedAt,
}: Readonly<{
  coverArticles: PdfBundleArticleDoc[];
  siteUrl: string;
  generatedAt: string;
}>) => (
  <section data-part="cover">
    <div data-part="cover-title">Your PDF Article Bundle</div>
    <div data-part="cover-subtitle">
      {`${coverArticles.length} articles · Generated ${generatedAt} · ${siteUrl}`}
    </div>
    {coverArticles.map((article) => {
      const byline = bylineText(article);
      return (
        <div key={article._id} data-part="cover-item">
          <div data-part="cover-item-title">{article.title ?? "Untitled"}</div>
          {byline != null && (
            <div data-part="cover-item-byline">{`By ${byline}`}</div>
          )}
        </div>
      );
    })}
  </section>
);

/**
 * One renderable chunk of the bundle as a self-contained HTML document for
 * Chromium to print. The full PDF is a sequence of these interleaved with
 * spliced pdfEmbed pages, merged by render-bundle-pdf.
 */
export function renderBundleChunkHtml({
  sections,
  coverArticles,
  resources,
  heroImages,
  siteUrl,
  generatedAt,
  fontFaceCss,
}: BundleChunkHtmlProps): string {
  const hasCover = coverArticles != null;
  const markup = renderToStaticMarkup(
    <html lang="en">
      {/* eslint-disable-next-line @next/next/no-head-element -- a standalone document printed by Chromium, never rendered by Next */}
      <head>
        <meta charSet="utf-8" />
        <style
          // eslint-disable-next-line @eslint-react/dom-no-dangerously-set-innerhtml -- static module CSS plus base64 data URIs of our own font files; no external or user-controlled input
          dangerouslySetInnerHTML={{ __html: `${fontFaceCss}\n${PRINT_CSS}` }}
        />
      </head>
      <body>
        {coverArticles != null && (
          <CoverPage
            coverArticles={coverArticles}
            siteUrl={siteUrl}
            generatedAt={generatedAt}
          />
        )}
        {sections.map((section, index) => (
          <SectionView
            key={`${section.article._id}:${section.blocks[0]?._key ?? "start"}`}
            section={section}
            breakBefore={section.isStart && (hasCover || index > 0)}
            resources={resources}
            heroImages={heroImages}
            siteUrl={siteUrl}
          />
        ))}
      </body>
    </html>,
  );

  return `<!DOCTYPE html>${markup}`;
}
