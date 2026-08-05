import NextImage from "next/image";
import type { ImageProps as NextImageProps } from "next/image";
import { Image as SanityImage } from "next-sanity/image";

import { isSanityCdnUrl } from "@/sanity/is-sanity-cdn-url";

export type ImageProps = Omit<NextImageProps, "loader"> & {
  loader?: never;
};

export function Image({ src, ...props }: ImageProps) {
  if (typeof src === "string" && isSanityCdnUrl(src)) {
    return <SanityImage src={src} {...props} />;
  }

  return <NextImage src={src} {...props} />;
}

Image.displayName = "Image";
