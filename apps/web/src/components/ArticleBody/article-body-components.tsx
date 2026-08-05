import type {
  PortableTextComponents,
  PortableTextTypeComponentProps,
} from "@portabletext/react";
import type { ARTICLE_QUERY_RESULT } from "@nr/sanity/types";

import { richTextComponents } from "@/components/RichText/rich-text-components";
import type { ArticleLayoutVariant } from "@/lib/articles/article-layout-variant";
import { sanityImageSourceToProps } from "@/sanity/image";

import { ArticleAdPlaceholder } from "./ArticleAdPlaceholder";
import { ArticleInlineRecirculation } from "./ArticleInlineRecirculation";
import { EmbedBlock } from "./EmbedBlock";
import { ImageGallery } from "./ImageGallery/ImageGallery";
import type { ImageGalleryImage } from "./ImageGallery/ImageGallery";
import type { InlineRecirculationBlock } from "./insert-inline-recirculation";
import { InlineImageBlock } from "./InlineImageBlock";
import { PdfEmbed } from "./PdfEmbed";
import { PullQuoteDisplay } from "./PullQuoteDisplay";
import { SocialEmbed } from "./SocialEmbed";
import { VideoEmbed } from "./VideoEmbed";

type BodyBlock = NonNullable<
  NonNullable<ARTICLE_QUERY_RESULT>["bodyCopy"]
>[number];
type VideoEmbedBlock = Extract<BodyBlock, { _type: "videoEmbed" }>;
type SocialEmbedBlock = Extract<BodyBlock, { _type: "socialEmbed" }>;
type PdfEmbedBlock = Extract<BodyBlock, { _type: "pdfEmbed" }>;
type EmbedBlockValue = Extract<BodyBlock, { _type: "embedBlock" }>;
type InlineImageBlockValue = Extract<BodyBlock, { _type: "inlineImage" }>;
type PullQuoteBlockValue = Extract<BodyBlock, { _type: "pullQuote" }>;
type ImageGalleryBlockValue = Extract<BodyBlock, { _type: "imageGallery" }>;

const MAX_INLINE_IMAGE_WIDTH = 1600;

// The inline image is fluid (w-full), so `sizes` must describe the slot it
// actually renders into or next/image over-fetches on high-DPR phones. The
// body slot is 6-of-12 columns at lg (full width below); immersive images
// break out to 8-of-12 columns at lg. Widths derived from the grid tokens in
// ds-grid-custom.css.
const INLINE_IMAGE_SIZES = {
  standard: "(min-width: 64rem) 672px, 100vw",
  immersive: "(min-width: 90rem) 860px, (min-width: 64rem) 63vw, 100vw",
} as const;

// The gallery's peek carousel shows a partial next/prev slide, so its slot is
// narrower than a full-width block: ~calc(100%-50px) standard, ~77% immersive.
const IMAGE_GALLERY_SIZES = {
  standard: "(min-width: 64rem) calc(100vw - 50px), 100vw",
  immersive: "(min-width: 64rem) 77vw, 100vw",
} as const;

const naturalImageBox = (
  dimensions: { width?: number; height?: number } | null | undefined,
): Readonly<{ width: number; height: number }> | undefined => {
  if (!dimensions?.width || !dimensions.height) {
    return;
  }
  const width = Math.min(dimensions.width, MAX_INLINE_IMAGE_WIDTH);
  const height = Math.round(width * (dimensions.height / dimensions.width));
  return { width, height };
};

export const getArticleBodyComponents = (
  layout: ArticleLayoutVariant,
): PortableTextComponents => ({
  ...richTextComponents,
  types: {
    videoEmbed: ({
      value,
    }: PortableTextTypeComponentProps<VideoEmbedBlock>) => (
      <VideoEmbed
        url={value.url}
        fileUrl={value.fileUrl ?? undefined}
        orientation={
          value.orientation === "vertical" ? "vertical" : "horizontal"
        }
        breakout={layout === "immersive"}
      />
    ),
    socialEmbed: ({
      value,
    }: PortableTextTypeComponentProps<SocialEmbedBlock>) => (
      <SocialEmbed url={value.url} />
    ),
    pdfEmbed: ({ value }: PortableTextTypeComponentProps<PdfEmbedBlock>) => (
      <PdfEmbed
        fileUrl={value.fileUrl}
        fileName={value.fileName}
        scribdUrl={value.scribdUrl}
        title={value.title}
      />
    ),
    embedBlock: ({
      value,
    }: PortableTextTypeComponentProps<EmbedBlockValue>) => (
      <EmbedBlock
        embed={value.embed}
        title={value.title}
        height={value.height}
      />
    ),
    inlineImage: ({
      value,
    }: PortableTextTypeComponentProps<InlineImageBlockValue>) => {
      const box = naturalImageBox(value.image?.dimensions);
      const image = box
        ? sanityImageSourceToProps(
            value.image,
            box,
            value.alt ?? "",
            INLINE_IMAGE_SIZES[layout],
          )
        : undefined;
      if (!image) {
        return null;
      }
      return (
        <InlineImageBlock
          image={image}
          caption={value.caption ?? undefined}
          breakout={layout === "immersive"}
        />
      );
    },
    pullQuote: ({
      value,
    }: PortableTextTypeComponentProps<PullQuoteBlockValue>) => (
      <PullQuoteDisplay
        quote={value.quote ?? ""}
        attribution={value.attribution ?? undefined}
        subCopy={value.subCopy ?? undefined}
        articleType={layout}
      />
    ),
    imageGallery: ({
      value,
    }: PortableTextTypeComponentProps<ImageGalleryBlockValue>) => {
      const galleryLayout =
        value.variant === "breaker" ? "immersive" : "standard";
      const images = (value.images ?? []).reduce<ImageGalleryImage[]>(
        (acc, item) => {
          const box = naturalImageBox(item.image?.dimensions);
          const image = box
            ? sanityImageSourceToProps(
                item.image,
                box,
                item.alt ?? "",
                IMAGE_GALLERY_SIZES[galleryLayout],
              )
            : undefined;
          if (image) {
            acc.push({
              image,
              byline: item.byline ?? "",
              caption: item.caption ?? undefined,
            });
          }
          return acc;
        },
        [],
      );
      return (
        <ImageGallery
          images={images}
          layout={galleryLayout}
          title={value.title ?? undefined}
        />
      );
    },
    inlineRecirculation: ({
      value,
    }: PortableTextTypeComponentProps<InlineRecirculationBlock>) => (
      <ArticleInlineRecirculation articles={value.articles} />
    ),
    adPlaceholder: () => <ArticleAdPlaceholder />,
  },
});
