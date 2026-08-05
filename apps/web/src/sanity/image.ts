import { createImageUrlBuilder } from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url";
import { stegaClean } from "next-sanity";

import type { ImageProps } from "@/components/Image/Image";

import { dataset, projectId } from "./env";

const builder = createImageUrlBuilder({ projectId, dataset });

export function urlFor(source: SanityImageSource) {
  return builder.image(source);
}

type SanityHeroImage = Readonly<{
  alt?: string | null;
  image?: (SanityImageSource & { lqip?: string | null }) | null;
}>;

type ImageBox = Readonly<{ width: number; height: number }>;

function getLqip(source: SanityImageSource): string | null | undefined {
  return typeof source === "object" && "lqip" in source
    ? // eslint-disable-next-line @typescript-eslint/consistent-type-assertions
      (source.lqip as string | null | undefined)
    : undefined;
}

function imageSourceToProps(
  source: SanityImageSource,
  box: ImageBox,
  alt: string,
  sizes?: string,
): ImageProps {
  const src = urlFor(source)
    .width(box.width)
    .height(box.height)
    .fit("crop")
    .auto("format")
    .url();

  const lqip = getLqip(source);

  return {
    alt,
    height: box.height,
    sizes: sizes ?? `${box.width}px`,
    src,
    width: box.width,
    ...(lqip ? { blurDataURL: lqip, placeholder: "blur" as const } : {}),
  };
}

export function sanityImageToProps(
  heroImage: SanityHeroImage | null | undefined,
  box: ImageBox,
  sizes?: string,
): ImageProps | undefined {
  const source = heroImage?.image;
  if (!source) {
    return undefined;
  }

  const alt = stegaClean(heroImage?.alt ?? "").trim();

  return imageSourceToProps(source, box, alt, sizes);
}

export function sanityImageSourceToProps(
  source: SanityImageSource | null | undefined,
  box: ImageBox,
  rawAlt: string,
  sizes?: string,
): ImageProps | undefined {
  if (!source) {
    return undefined;
  }

  const alt = stegaClean(rawAlt).trim();
  if (!alt) {
    return undefined;
  }

  return imageSourceToProps(source, box, alt, sizes);
}
