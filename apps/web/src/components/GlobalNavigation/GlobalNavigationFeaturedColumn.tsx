"use client";

import type { SanityImageSource } from "@sanity/image-url";
import { buildAuthorPath } from "@nr/sanity/lib/urls/build-author-path";
import { slugify } from "@nr/sanity/lib/urls/slugify";
import Link from "next/link";
import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";
import { Card } from "@/components/Card/Card";
import type {
  MagazinePromo,
  NavArticleCard,
} from "@/components/GlobalNavigation/GlobalNavigation.types";
import { mobileMenuSectionHeadingClassName } from "@/components/GlobalNavigation/global-navigation-variants";
import { Image } from "@/components/Image/Image";
import type { BylineAuthor } from "@/components/ui/byline/byline";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";
import { urlFor } from "@/sanity/image-url";

function resolveNavImageSrc(
  sanityImage: SanityImageSource | undefined,
  imageUrl: string | undefined,
): string {
  if (sanityImage != null) {
    return urlFor(sanityImage).url();
  }

  return imageUrl ?? "";
}

function navArticleBylineToAuthors(
  byline: string | undefined,
): BylineAuthor[] | undefined {
  const name = byline?.trim();

  if (name == null || name.length === 0) {
    return undefined;
  }

  const slug = slugify(name);
  const href = buildAuthorPath(slug);

  return href == null ? undefined : [{ _id: slug, name, href }];
}

type GlobalNavigationFeaturedColumnLayout = "desktop" | "mobile";

type GlobalNavigationFeaturedColumnProps = Readonly<{
  layout: GlobalNavigationFeaturedColumnLayout;
  articles: NavArticleCard[];
  magazinePromo?: MagazinePromo;
  columnImage?: SanityImageSource;
  columnImageAlt?: string;
}>;

type FeaturedArticleCardProps = Readonly<{
  article: NavArticleCard;
}>;

function resolveFeaturedArticleCardImage(
  article: NavArticleCard,
):
  | Readonly<{ alt: string; height: number; src: string; width: number }>
  | undefined {
  const alt = article.imageAlt ?? article.title;
  const src = resolveNavImageSrc(article.image, article.imageUrl);

  if (src.length === 0) {
    return undefined;
  }

  return {
    alt,
    height: 80,
    src,
    width: 80,
  };
}

function FeaturedArticleCard({ article }: FeaturedArticleCardProps) {
  const image = resolveFeaturedArticleCardImage(article);

  return (
    <Card
      authors={navArticleBylineToAuthors(article.byline)}
      image={image}
      link={{
        href: article.href,
      }}
      size="xs"
      title={article.title}
    />
  );
}

type FeaturedArticleListProps = Readonly<{
  articles: NavArticleCard[];
}>;

function FeaturedArticleList({ articles }: FeaturedArticleListProps) {
  if (articles.length === 0) {
    return null;
  }

  return (
    <ul className="flex w-full list-none flex-col gap-4 p-0">
      {articles.map((article) => (
        <li className="flex flex-col gap-4" key={article.href}>
          <Separator orientation="horizontal" />
          <FeaturedArticleCard article={article} />
        </li>
      ))}
    </ul>
  );
}

type FeaturedColumnImageProps = Readonly<{
  columnImage?: SanityImageSource;
  columnImageAlt?: string;
}>;

function FeaturedColumnImage({
  columnImage,
  columnImageAlt,
}: FeaturedColumnImageProps) {
  if (columnImage == null) {
    return null;
  }

  const src = urlFor(columnImage).url();

  if (src.length === 0) {
    return null;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- CMS image with fluid max-width sizing in navigation
    <img alt={columnImageAlt ?? ""} className="h-auto max-w-full" src={src} />
  );
}

type FeaturedMagazineRowProps = Readonly<{
  promo: MagazinePromo;
}>;

function FeaturedMagazineRow({ promo }: FeaturedMagazineRowProps) {
  const { t } = useT("navigation");
  const headline = promo.headline ?? promo.title;
  const hasCoverImage =
    promo.coverImage != null ||
    (promo.coverImageUrl != null && promo.coverImageUrl.length > 0);

  if (
    !hasCoverImage ||
    promo.href.trim().length === 0 ||
    headline.trim().length === 0
  ) {
    return null;
  }

  return (
    <div className="flex w-full gap-4">
      <Link
        className={cn("relative block h-26.75 w-20 shrink-0", "focus-ring")}
        href={promo.href}
      >
        <Image
          alt={promo.coverImageAlt}
          className="rounded-sm object-cover"
          fill
          sizes="80px"
          src={resolveNavImageSrc(promo.coverImage, promo.coverImageUrl)}
        />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col items-start justify-between self-stretch">
        {promo.issueLabel.length > 0 && (
          <p className="body-xs-medium text-text-base-tertiary">
            {promo.issueLabel}
          </p>
        )}
        <p className="heading-sm-regular">{headline}</p>
        <Button asChild size="sm" variant="primary">
          <Link href={promo.href}>{t("featured.readNow")}</Link>
        </Button>
      </div>
    </div>
  );
}

export function GlobalNavigationFeaturedColumn({
  layout,
  articles,
  magazinePromo,
  columnImage,
  columnImageAlt,
}: GlobalNavigationFeaturedColumnProps) {
  const { t } = useT("navigation");
  const hasArticles = articles.length > 0;
  const hasMagazine = magazinePromo != null;

  if (!hasArticles && !hasMagazine) {
    return null;
  }

  const isMobile = layout === "mobile";
  const sectionGapClassName = isMobile ? "gap-4" : "gap-6";
  const headingClassName = isMobile
    ? mobileMenuSectionHeadingClassName
    : "heading-sm-medium";

  return (
    <section className={cn("flex w-full flex-col", sectionGapClassName)}>
      <h2 className={headingClassName}>{t("featured.heading")}</h2>
      <div className={cn("flex w-full flex-col", sectionGapClassName)}>
        {hasArticles && (
          <div className="border-border-base-primary flex w-full flex-col items-center gap-5 rounded-sm border border-solid p-5">
            {columnImage != null && (
              <FeaturedColumnImage
                columnImage={columnImage}
                columnImageAlt={columnImageAlt}
              />
            )}
            <FeaturedArticleList articles={articles} />
          </div>
        )}
        {hasMagazine && magazinePromo != null && (
          <FeaturedMagazineRow promo={magazinePromo} />
        )}
      </div>
    </section>
  );
}
