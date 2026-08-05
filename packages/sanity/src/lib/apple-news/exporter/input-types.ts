export type PortableTextMarkDef = {
  _key: string;
  _type: string;
  href?: string;
};

export type PortableTextSpan = {
  _type: "span";
  _key?: string;
  text: string;
  marks?: string[];
};

export type PortableTextChild =
  PortableTextSpan | { _type: string; _key?: string };

export type PortableTextTextBlock = {
  _type: "block";
  _key?: string;
  style?: string;
  listItem?: "bullet" | "number";
  level?: number;
  children: PortableTextChild[];
  markDefs?: PortableTextMarkDef[];
};

export type AppleNewsVideoEmbedBlock = {
  _type: "videoEmbed";
  _key?: string;
  url: string;
};

export type AppleNewsSocialEmbedBlock = {
  _type: "socialEmbed";
  _key?: string;
  url: string;
};

export type AppleNewsPdfEmbedBlock = {
  _type: "pdfEmbed";
  _key?: string;
  title?: string;
  scribdUrl?: string;
  fileUrl?: string;
};

export type AppleNewsEmbedBlock = {
  _type: "embedBlock";
  _key?: string;
  embed: string;
  title?: string;
  height?: number;
};

export type AppleNewsImageBlock = {
  _type: "image";
  _key?: string;
  url?: string;
  asset?: unknown;
  alt?: string;
  caption?: string;
  alignment?: "left" | "right";
};

export type AppleNewsBodyBlock =
  | PortableTextTextBlock
  | AppleNewsVideoEmbedBlock
  | AppleNewsSocialEmbedBlock
  | AppleNewsPdfEmbedBlock
  | AppleNewsEmbedBlock
  | AppleNewsImageBlock;

export type AppleNewsCoverProvider = "image" | "video_url" | "embedwebvideo";

export type AppleNewsCover = {
  url: string;
  caption?: string;
  provider: AppleNewsCoverProvider;
  stillUrl?: string;
};

export type AppleNewsArticleInput = {
  identifier: string;
  title: string;
  canonicalUrl?: string;
  language?: string;
  excerpt?: string;
  intro?: string;
  authors: string[];
  customByline?: string;
  publishedAt?: string;
  createdAt?: string;
  modifiedAt?: string;
  cover?: AppleNewsCover;
  body: AppleNewsBodyBlock[];
};

export type AppleNewsExportOptions = {
  slugText?: string;
  pullquoteText?: string;
  pullquotePosition?: "top" | "middle" | "bottom";
  useImageComponent?: boolean;
  suppressVideoURL?: boolean;
};

export type AppleNewsExportSettings = {
  useRemoteImages: boolean;
  fullBleedImages: boolean;
  deduplicateCoverMedia: boolean;
  htmlSupport: boolean;
  inArticlePosition: number;
};

export const APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS: AppleNewsExportSettings = {
  useRemoteImages: true,
  fullBleedImages: false,
  deduplicateCoverMedia: false,
  htmlSupport: true,
  inArticlePosition: 3,
};
