/* eslint-disable @next/next/no-img-element */
import type { ImageLoader, ImageProps as NextImageProps } from "next/image";
import type { ImageProps as SanityImageProps } from "next-sanity/image";

type NextImageMockProps = NextImageProps & {
  "data-testid"?: string;
};

type SanityImageMockProps = SanityImageProps & {
  "data-testid"?: string;
};

function resolveMockImageSrc(src: NextImageProps["src"]): string {
  if (typeof src === "string") {
    return src;
  }

  if ("default" in src) {
    return src.default.src;
  }

  return src.src;
}

export function NextImageMock({
  alt,
  className,
  "data-testid": dataTestId,
  src,
  ...props
}: NextImageMockProps) {
  return (
    <img
      alt={alt}
      className={className}
      data-testid={dataTestId}
      src={resolveMockImageSrc(src)}
      {...props}
    />
  );
}

export function SanityImageMock({
  alt,
  className,
  "data-testid": dataTestId,
  src,
  ...props
}: SanityImageMockProps) {
  return (
    <img
      alt={alt}
      className={className}
      data-testid={dataTestId}
      src={src}
      {...props}
    />
  );
}

export const sanityImageLoader: ImageLoader = ({ src }) => src;
