"use client";

import { useId } from "react";
import type { ComponentProps } from "react";

import type { BylineAuthor } from "@/components/ui/byline/byline";
import { LiveDotIcon } from "@/components/icons/live-dot";
import type { MagazineCardCoverShape } from "@/components/MagazineCard/magazine-card-variants";
import { MagazineCard } from "@/components/MagazineCard/MagazineCard";
import { Carousel } from "@/components/ui/carousel/carousel";
import { useCarouselSlideFocus } from "@/components/ui/carousel/carousel-slide-focus-hook";
import {
  CarouselContent,
  CarouselControls,
  CarouselItem,
} from "@/components/ui/carousel/carousel-components";
import { Image } from "@/components/Image/Image";
import type { ImageProps } from "@/components/Image/Image";
import { cn } from "@/lib/cn";
import type { LinkProps } from "next/link";

export type ImmersiveFeaturedContentPackageArticle = Readonly<{
  title: string;
  link: LinkProps;
  image: ImageProps;
  authors?: readonly BylineAuthor[];
  background?: "primary" | "secondary";
  coverShape?: MagazineCardCoverShape;
}>;

export type ImmersiveFeaturedContentPackageProps = Readonly<
  Omit<ComponentProps<"section">, "children"> & {
    sectionLabel?: string;
    title: string;
    dek?: string;
    backgroundImage: ImageProps;
    articles: readonly [
      ImmersiveFeaturedContentPackageArticle,
      ...ImmersiveFeaturedContentPackageArticle[],
    ];
  }
>;

const mobileBackgroundOverlay =
  "linear-gradient(0deg, var(--colors-bg-base-alpha-40, rgba(0, 0, 0, 0.4)) 0%, var(--colors-bg-base-alpha-40, rgba(0, 0, 0, 0.4)) 100%), linear-gradient(170deg, var(--gradient-overlay-primary-stop-2, rgba(0, 0, 0, 0.6)) 22.15%, var(--gradient-overlay-primary-stop-1, rgba(0, 0, 0, 0)) 37.34%)";

const desktopBackgroundOverlay =
  "linear-gradient(80deg, var(--gradient-overlay-primary-stop-2, rgba(0, 0, 0, 0.6)) 0%, var(--gradient-overlay-primary-stop-1, rgba(0, 0, 0, 0)) 100%)";

type ArticleCardProps = Readonly<
  Pick<
    ComponentProps<typeof MagazineCard>,
    "ref" | "slideDescribedBy" | "slideTabIndex"
  > & {
    article: ImmersiveFeaturedContentPackageArticle;
    className?: string;
  }
>;

function ArticleCard({
  article,
  className,
  ref,
  slideDescribedBy,
  slideTabIndex,
}: ArticleCardProps) {
  return (
    <MagazineCard
      authors={article.authors ? [...article.authors] : undefined}
      background={article.background ?? "primary"}
      className={cn("themelight text-text-base-primary", className)}
      coverShape={article.coverShape}
      image={article.image}
      link={article.link}
      ref={ref}
      size="lg"
      slideDescribedBy={slideDescribedBy}
      slideTabIndex={slideTabIndex}
      title={article.title}
    />
  );
}

type CarouselArticleCardProps = Readonly<{
  article: ImmersiveFeaturedContentPackageArticle;
  className?: string;
  slideIndex: number;
}>;

function CarouselArticleCard({
  article,
  className,
  slideIndex,
}: CarouselArticleCardProps) {
  const { slideDescribedBy, slideRef, slideTabIndex } =
    useCarouselSlideFocus(slideIndex);

  return (
    <ArticleCard
      article={article}
      className={className}
      ref={slideRef}
      slideDescribedBy={slideDescribedBy}
      slideTabIndex={slideTabIndex}
    />
  );
}

export const ImmersiveFeaturedContentPackage = ({
  articles,
  backgroundImage,
  className,
  dek,
  sectionLabel,
  title,
  ...rest
}: ImmersiveFeaturedContentPackageProps) => {
  const titleId = useId();
  const hasCarousel = articles.length > 1;

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        "themedark text-text-base-primary relative overflow-hidden py-16 xl:py-20",
        className,
      )}
      data-testid="immersive-featured-content-package"
      {...rest}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <Image {...backgroundImage} alt="" className="object-cover" fill />
        <div
          className="absolute inset-0 xl:hidden"
          style={{ backgroundImage: mobileBackgroundOverlay }}
        />
        <div
          className="absolute inset-0 hidden xl:block"
          style={{ backgroundImage: desktopBackgroundOverlay }}
        />
      </div>

      <div className="grid-standard relative gap-y-8 xl:items-start xl:gap-y-0">
        <div className="col-span-12 flex min-w-0 flex-col gap-6 xl:col-span-8 xl:h-127 xl:gap-40.5">
          {sectionLabel ? (
            <div className="flex items-center gap-1.5">
              <LiveDotIcon className="text-bg-button-primary-regular-default" />
              <p className="label-sm-all-caps-regular">{sectionLabel}</p>
            </div>
          ) : null}
          <div className="flex flex-col gap-4">
            <h2
              className="heading-xl-regular xl:display-md-regular"
              id={titleId}
            >
              {title}
            </h2>
            {dek ? (
              <p className="body-sm-regular text-text-base-secondary xl:body-md-regular line-clamp-2 xl:line-clamp-none">
                {dek}
              </p>
            ) : null}
          </div>
        </div>

        <div className="col-span-12 min-w-0 xl:col-span-4 xl:col-start-9">
          {hasCarousel ? (
            <Carousel
              className="gap-8 xl:gap-6"
              label={`${title} carousel`}
              opts={{ align: "start", loop: true, slidesToScroll: 1 }}
            >
              <CarouselContent role="group">
                {articles.map((article, index) => (
                  <CarouselItem
                    key={
                      typeof article.link.href === "string"
                        ? article.link.href
                        : article.title
                    }
                    className="w-full xl:pl-7 xl:first:pl-0"
                    hideWhenInactive
                    role="group"
                    slideIndex={index}
                  >
                    <CarouselArticleCard article={article} slideIndex={index} />
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselControls size="lg" />
            </Carousel>
          ) : (
            <ArticleCard article={articles[0]} />
          )}
        </div>
      </div>
    </section>
  );
};

ImmersiveFeaturedContentPackage.displayName = "ImmersiveFeaturedContentPackage";
