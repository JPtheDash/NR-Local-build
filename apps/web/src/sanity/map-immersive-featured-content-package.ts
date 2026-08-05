import { stegaClean } from "next-sanity";

import type {
  ImmersiveFeaturedContentPackageArticle,
  ImmersiveFeaturedContentPackageProps,
} from "@/components/ImmersiveFeaturedContentPackage/ImmersiveFeaturedContentPackage";
import type { ImageProps } from "@/components/Image/Image";
import { urlFor } from "@/sanity/image";
import { mapArticleCardBase } from "@/sanity/map-article-card";
import type { ACTIVE_HOME_PAGE_QUERY_RESULT } from "@nr/sanity/types";

type ContentPackage = NonNullable<
  NonNullable<ACTIVE_HOME_PAGE_QUERY_RESULT>["contentPackages"]
>[number];

type ImmersiveFeaturedContentPackageData = Extract<
  ContentPackage,
  { _type: "immersiveFeaturedContentPackage" }
>;

type CarouselItem = NonNullable<
  ImmersiveFeaturedContentPackageData["carouselItems"]
>[number];

const carouselImageWidth = 600;
const carouselImageHeight = 800;
const backgroundImageWidth = 1440;
const backgroundImageHeight = 900;

function mapCarouselItem(
  item: CarouselItem,
): ImmersiveFeaturedContentPackageArticle | null {
  const base = mapArticleCardBase(item);
  if (!base) {
    return null;
  }

  const imageSource = item.heroImage?.image;
  const alt = stegaClean(item.heroImage?.alt ?? "").trim();
  if (!alt || !imageSource?.asset) {
    return null;
  }

  const src = urlFor(imageSource)
    .width(carouselImageWidth)
    .height(carouselImageHeight)
    .fit("crop")
    .auto("format")
    .url();

  const image: ImageProps = {
    alt,
    height: carouselImageHeight,
    sizes: "(min-width: 1440px) 180px, 240px",
    src,
    width: carouselImageWidth,
    ...(imageSource.lqip
      ? { blurDataURL: imageSource.lqip, placeholder: "blur" as const }
      : {}),
  };

  return {
    authors: base.authors,
    image,
    link: { href: base.href },
    title: base.title,
  };
}

export function mapImmersiveFeaturedContentPackage(
  contentPackage: ImmersiveFeaturedContentPackageData,
): ImmersiveFeaturedContentPackageProps | null {
  const title = stegaClean(contentPackage.title ?? "").trim();
  if (!title) {
    return null;
  }

  if (!contentPackage.backgroundImage?.asset) {
    return null;
  }

  const bgSrc = urlFor(contentPackage.backgroundImage)
    .width(backgroundImageWidth)
    .height(backgroundImageHeight)
    .fit("crop")
    .auto("format")
    .url();

  const articles = (contentPackage.carouselItems ?? []).flatMap((item) => {
    const mapped = mapCarouselItem(item);
    return mapped ? [mapped] : [];
  });

  if (articles.length === 0) {
    return null;
  }

  const [first, ...rest] = articles;

  const backgroundImage: ImageProps = {
    alt: "",
    fill: true,
    sizes: "100vw",
    src: bgSrc,
  };

  return {
    articles: [first, ...rest],
    backgroundImage,
    title,
    ...(contentPackage.packageLabel
      ? { sectionLabel: contentPackage.packageLabel }
      : {}),
    ...(contentPackage.description ? { dek: contentPackage.description } : {}),
  };
}
