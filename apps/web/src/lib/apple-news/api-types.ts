export const APPLE_NEWS_API_HOST = "https://news-api.apple.com";

export type AppleNewsArticleData = {
  id: string;
  revision: string;
  createdAt: string;
  modifiedAt: string;
  shareUrl: string;
  state?: string;
  type?: string;
  title?: string;
  isHidden?: boolean;
  isPaid?: boolean;
  isPreview?: boolean;
  isSponsored?: boolean;
  maturityRating?: string;
  [key: string]: unknown;
};

export type AppleNewsArticleResponse = {
  data: AppleNewsArticleData;
};

export type AppleNewsSection = {
  id: string;
  name: string;
  isDefault?: boolean;
  links: { self: string };
  [key: string]: unknown;
};

export type AppleNewsSectionsResponse = {
  data: AppleNewsSection[];
};

export type AppleNewsChannel = {
  id: string;
  name: string;
  links: { self: string; defaultSection?: string };
  [key: string]: unknown;
};

export type AppleNewsChannelResponse = {
  data: AppleNewsChannel;
};

export type AppleNewsArticleMetadata = {
  data: {
    links?: { sections: string[] };
    isHidden?: boolean;
    isPaid?: boolean;
    isPreview?: boolean;
    isSponsored?: boolean;
    maturityRating?: string;
    revision?: string;
    [key: string]: unknown;
  };
};

export type AppleNewsErrorDetail = {
  code: string;
  message?: string;
  keyPath?: string[];
  value?: string;
  status?: string;
};

export type AppleNewsErrorResponse = {
  errors: AppleNewsErrorDetail[];
};
