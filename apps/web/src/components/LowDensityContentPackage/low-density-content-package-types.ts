import type { ComponentProps } from "react";

import type { LinkProps } from "next/link";

import type { ImageProps } from "@/components/Image/Image";

import type { MagazineCard } from "@/components/MagazineCard/MagazineCard";
import type { MediaCard } from "@/components/MediaCard/MediaCard";
import type { BylineAuthor } from "@/components/ui/byline/byline";

export type LowDensityMediaItem = Readonly<{
  id: string;
  kind: "media";
}> &
  Pick<
    ComponentProps<typeof MediaCard>,
    | "articleId"
    | "durationLabel"
    | "orientation"
    | "thumbnail"
    | "videoSrc"
    | "videoTitle"
  >;

export type LowDensityMagazineItem = Readonly<{
  id: string;
  kind: "magazine";
}> &
  Pick<
    ComponentProps<typeof MagazineCard>,
    "authors" | "image" | "link" | "title"
  >;

export type LowDensityAuthorItem = Readonly<{
  authors: BylineAuthor[];
  id: string;
  image: ImageProps;
  kind: "author";
  link?: LinkProps;
  title: string;
}>;

export type LowDensityContentPackageItem =
  LowDensityAuthorItem | LowDensityMagazineItem | LowDensityMediaItem;
