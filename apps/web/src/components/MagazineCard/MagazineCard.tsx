import type { ComponentProps } from "react";
import { useId } from "react";

import type { BylineAuthor } from "@/components/ui/byline/byline";
import { Byline } from "@/components/ui/byline/byline";
import { Button } from "@/components/Button/Button";
import { Eyebrow } from "@/components/Eyebrow/Eyebrow";
import { cn } from "@/lib/cn";
import { Image } from "@/components/Image/Image";
import type { ImageProps } from "@/components/Image/Image";
import type { LinkProps } from "next/link";
import Link from "next/link";

import type { MagazineCardCoverShape } from "@/components/MagazineCard/magazine-card-variants";
import {
  magazineCardImageContainerVariants,
  magazineCardImageOnlyTitleLinkVariants,
  magazineCardShellVariants,
  magazineCardTitleLinkVariants,
  magazineCardTitleVariants,
  resolveMagazineCardImageSizes,
} from "@/components/MagazineCard/magazine-card-variants";

type MagazineCardSize = "lg" | "md" | "sm";
type MagazineCardBackground = "primary" | "secondary" | "image-only";

const defaultMagazineCardSize: MagazineCardSize = "lg";
const defaultMagazineCardBackground: MagazineCardBackground = "secondary";

const coverShapeForBackground = (
  background: MagazineCardBackground,
): MagazineCardCoverShape => (background === "primary" ? "portrait" : "square");

type MagazineCardCta = {
  label: string;
  link: LinkProps;
};

type MagazineCardBodyProps = {
  authors?: BylineAuthor[];
  background?: MagazineCardBackground;
  coverShape?: MagazineCardCoverShape;
  cta?: MagazineCardCta;
  eyebrow?: string;
  image: ImageProps;
  link?: LinkProps;
  reserveBylineSpace?: boolean;
  size?: MagazineCardSize;
  subgridRows?: boolean;
  title: string;
};

type MagazineCardBodyInternalProps = MagazineCardBodyProps & {
  titleHeadingId: string;
};

type MagazineCardProps = Readonly<
  Omit<ComponentProps<"article">, "title"> &
    MagazineCardBodyProps & {
      slideDescribedBy?: string;
      slideTabIndex?: -1;
    }
>;

const MagazineCardCover = ({
  className,
  coverShape,
  image,
  size,
}: Readonly<{
  className?: string;
  coverShape: MagazineCardCoverShape;
  image: ImageProps;
  size: MagazineCardSize;
}>) => (
  <div
    className={cn(
      magazineCardImageContainerVariants({ coverShape, size }),
      className,
    )}
    data-testid="magazine-card-cover"
  >
    <Image
      alt=""
      className="object-cover"
      fill
      preload={image.preload}
      sizes={image.sizes ?? resolveMagazineCardImageSizes(size, coverShape)}
      src={image.src}
    />
  </div>
);

const MagazineCardByline = ({
  authors,
  reserveSpace,
}: Readonly<{
  authors?: BylineAuthor[];
  reserveSpace: boolean;
}>) => {
  const hasAuthors = Boolean(authors?.length);
  if (!hasAuthors && !reserveSpace) {
    return null;
  }

  return (
    <div
      className={cn(
        "relative z-2 flex w-full shrink-0 flex-col items-center",
        // At least two byline lines tall so covers align across siblings.
        reserveSpace && "min-h-8",
      )}
      data-testid="magazine-card-byline"
    >
      {hasAuthors ? (
        <Byline
          authors={authors ?? []}
          className="relative z-2 text-center"
          intro="by"
          renderLinks
        />
      ) : null}
    </div>
  );
};

function MagazineCardImageOnlyBody({
  cta,
  eyebrow,
  image,
  link,
  size = defaultMagazineCardSize,
  title,
  titleHeadingId,
}: Readonly<MagazineCardBodyInternalProps>) {
  const titleClassName = magazineCardTitleVariants({ size });
  const imageOnlyTitleLinkClassName = magazineCardImageOnlyTitleLinkVariants({
    size,
  });

  return (
    <>
      <div
        className="relative aspect-3/4 w-20 shrink-0 overflow-hidden lg:w-full"
        data-testid="magazine-card-cover"
      >
        <Image
          alt=""
          className="object-cover"
          fill
          preload={image.preload}
          sizes={image.sizes ?? resolveMagazineCardImageSizes(size, "portrait")}
          src={image.src}
        />
      </div>
      <div className="relative z-2 flex min-w-0 flex-1 flex-col items-start justify-between gap-4 lg:w-full lg:flex-none lg:justify-start">
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        {link ? (
          <h3 className="text-left" id={titleHeadingId}>
            <Link {...link} className={imageOnlyTitleLinkClassName}>
              {title}
            </Link>
          </h3>
        ) : (
          <h3 className={cn(titleClassName, "text-left")} id={titleHeadingId}>
            {title}
          </h3>
        )}
        {cta ? (
          <Button
            asChild
            fullWidth={size === "sm"}
            size={size === "sm" ? "lg" : "md"}
            variant="primary"
          >
            <Link {...cta.link}>{cta.label}</Link>
          </Button>
        ) : null}
      </div>
    </>
  );
}

function MagazineCardBody({
  authors,
  background = defaultMagazineCardBackground,
  coverShape,
  cta,
  eyebrow,
  image,
  link,
  reserveBylineSpace = false,
  size = defaultMagazineCardSize,
  subgridRows = false,
  title,
  titleHeadingId,
}: Readonly<MagazineCardBodyInternalProps>) {
  const resolvedCoverShape = coverShape ?? coverShapeForBackground(background);
  const titleClassName = magazineCardTitleVariants({ size });
  const titleLinkClassName = magazineCardTitleLinkVariants({ size });

  if (background === "image-only") {
    return (
      <MagazineCardImageOnlyBody
        cta={cta}
        eyebrow={eyebrow}
        image={image}
        link={link}
        size={size}
        title={title}
        titleHeadingId={titleHeadingId}
      />
    );
  }

  return (
    <>
      <MagazineCardByline authors={authors} reserveSpace={reserveBylineSpace} />
      <MagazineCardCover
        className={cn(subgridRows && "row-start-2")}
        coverShape={resolvedCoverShape}
        image={image}
        size={size}
      />
      {link ? (
        <h3
          className={cn("text-center", subgridRows && "row-start-3")}
          id={titleHeadingId}
        >
          <Link {...link} className={titleLinkClassName}>
            {title}
          </Link>
        </h3>
      ) : (
        <h3
          className={cn(titleClassName, subgridRows && "row-start-3")}
          id={titleHeadingId}
        >
          {title}
        </h3>
      )}
    </>
  );
}

export const MagazineCard = ({
  authors,
  background = defaultMagazineCardBackground,
  className,
  coverShape,
  cta,
  eyebrow,
  image,
  link,
  ref,
  reserveBylineSpace,
  size = defaultMagazineCardSize,
  slideDescribedBy,
  slideTabIndex,
  subgridRows,
  title,
}: MagazineCardProps) => {
  const titleHeadingId = useId();
  const isCarouselSlide = slideTabIndex === -1;

  return (
    <article
      ref={ref}
      aria-describedby={slideDescribedBy}
      aria-labelledby={isCarouselSlide ? titleHeadingId : undefined}
      className={cn(
        magazineCardShellVariants({ background, size }),
        // Sections become rows of the surrounding grid, so the byline row
        // grows to the tallest sibling byline and covers stay aligned.
        subgridRows &&
          "row-span-3 grid grid-rows-subgrid items-start justify-items-center",
        className,
      )}
      data-testid="magazine-card-root"
      tabIndex={slideTabIndex}
    >
      <MagazineCardBody
        authors={authors}
        background={background}
        coverShape={coverShape}
        cta={cta}
        eyebrow={eyebrow}
        image={image}
        link={link}
        reserveBylineSpace={reserveBylineSpace}
        size={size}
        subgridRows={subgridRows}
        title={title}
        titleHeadingId={titleHeadingId}
      />
    </article>
  );
};

MagazineCard.displayName = "MagazineCard";
