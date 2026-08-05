/* eslint-disable max-lines */
import type { ComponentProps } from "react";

import { Avatar } from "@/components/Avatar/Avatar";
import { Badge } from "@/components/Badge/Badge";
import type { BadgeSize } from "@/components/Badge/Badge";
import { buttonVariants } from "@/components/Button/button-variants";
import { Image } from "@/components/Image/Image";
import type { ImageProps } from "@/components/Image/Image";
import { Byline } from "@/components/ui/byline/byline";
import type { BylineAuthor } from "@/components/ui/byline/byline";
import { Eyebrow } from "@/components/Eyebrow/Eyebrow";
import { cn } from "@/lib/cn";
import { cva } from "class-variance-authority";
import type { LinkProps } from "next/link";
import Link from "next/link";

type CardSize = "md" | "sm" | "xs";

type CardVariant = "image" | "video" | "author" | "magazineCover";

export type CardTitleTag = "h2" | "p";

const defaultCardTitleTag: CardTitleTag = "h2";

export type CardImageLayout = "stacked" | "mediaLeft";

export type CardImageAspectRatio = "video" | "3/4" | "square" | "5/7";

const defaultCardImageLayout: CardImageLayout = "stacked";

const defaultCardSize: CardSize = "md";

const defaultCardVariant: CardVariant = "image";

const cardAuthorTitleVariants = cva("group-hover/card-link:underline", {
  variants: {
    size: {
      md: "heading-xs-regular",
      sm: "heading-2xs-regular",
      xs: "heading-2xs-regular",
    },
  },
  defaultVariants: {
    size: defaultCardSize,
  },
});

const cardTitleVariants = cva("group-hover/card-link:underline", {
  variants: {
    size: {
      md: "heading-md-regular",
      sm: "heading-xs-regular",
      xs: "heading-2xs-regular",
    },
  },
  defaultVariants: {
    size: defaultCardSize,
  },
});

const cardHeaderDescriptionVariants = cva("text-text-base-secondary", {
  variants: {
    size: {
      md: "body-sm-regular",
      sm: "body-sm-regular",
      xs: "body-xs-regular",
    },
  },
  defaultVariants: {
    size: defaultCardSize,
  },
});

const cardImageVariants = cva("object-cover", {
  variants: {
    size: {
      md: "",
      sm: "size-20 shrink-0",
      xs: "size-20 shrink-0",
    },
    imageLayout: {
      stacked: "",
      mediaLeft: "",
    },
  },
  compoundVariants: [
    {
      size: "md",
      imageLayout: "stacked",
      class: "aspect-video h-auto w-full",
    },
    {
      size: "md",
      imageLayout: "mediaLeft",
      class: "aspect-3/4 h-auto w-full max-w-44 shrink-0",
    },
  ],
  defaultVariants: {
    size: defaultCardSize,
    imageLayout: defaultCardImageLayout,
  },
});

const cardVideoVariants = cva(
  "relative aspect-video shrink-0 overflow-hidden rounded-sm",
  {
    variants: {
      size: {
        md: "h-auto w-full max-w-44",
        sm: "w-32",
        xs: "w-20",
      },
    },
    defaultVariants: {
      size: defaultCardSize,
    },
  },
);

const cardShellVariants = cva("flex w-full min-w-0 items-start", {
  variants: {
    size: {
      md: "",
      sm: "gap-4",
      xs: "gap-4",
    },
    reverse: {
      true: "",
      false: "",
    },
    variant: {
      image: "",
      video: "",
      author: "",
      magazineCover: "",
    },
    imageLayout: {
      stacked: "",
      mediaLeft: "",
    },
  },
  compoundVariants: [
    {
      variant: "author",
      size: "md",
      reverse: false,
      class: "flex-row items-start gap-4",
    },
    {
      variant: "author",
      size: "md",
      reverse: true,
      class: "flex-row-reverse items-start gap-4",
    },
    {
      variant: "author",
      size: ["sm", "xs"],
      reverse: false,
      class: "flex-row items-start gap-3",
    },
    {
      variant: "author",
      size: ["sm", "xs"],
      reverse: true,
      class: "flex-row-reverse items-start gap-3",
    },
    {
      size: "md",
      variant: "image",
      imageLayout: "stacked",
      reverse: false,
      class: "flex-col gap-4",
    },
    {
      size: "md",
      variant: "image",
      imageLayout: "stacked",
      reverse: true,
      class: "flex-col-reverse gap-4",
    },
    {
      size: "md",
      variant: "image",
      imageLayout: "mediaLeft",
      reverse: false,
      class: "flex-row items-start gap-6",
    },
    {
      size: "md",
      variant: "image",
      imageLayout: "mediaLeft",
      reverse: true,
      class: "flex-row-reverse items-start gap-6",
    },
    {
      size: "md",
      variant: "video",
      reverse: false,
      class: "flex-row gap-6",
    },
    {
      size: "md",
      variant: "video",
      reverse: true,
      class: "flex-row-reverse gap-6",
    },
    {
      variant: "magazineCover",
      class: "flex-col gap-6 lg:gap-5",
    },
    {
      size: ["sm", "xs"],
      reverse: false,
      class: "flex-row",
    },
    {
      size: ["sm", "xs"],
      reverse: true,
      class: "flex-row-reverse",
    },
  ],
  defaultVariants: {
    size: defaultCardSize,
    reverse: false,
    variant: defaultCardVariant,
  },
});

const cardFocusLinkClassName = cn(
  "rounded-base",
  "focus-visible:shadow-[inset_0_0_0_2px_var(--colors-border-focus-inner)]",
  "focus-visible:outline-2 focus-visible:outline-offset-[4.5px]",
  "focus-visible:outline-(--colors-border-focus-outer) focus-visible:outline-dashed",
);

const cardOuterLinkClassName = cn(
  "group/card-link rounded-base",
  cardFocusLinkClassName,
);

function usesInternalCardLinks(variant: CardVariant): boolean {
  return variant === "magazineCover" || variant === "image";
}

export type CardBodyProps = {
  title: string;
  size?: CardSize;
  variant?: CardVariant;
  imageLayout?: CardImageLayout;
  imageAspectRatio?: CardImageAspectRatio;
  eyebrow?: string;
  description?: string;
  authors?: BylineAuthor[];
  comments?: string;
  image?: ImageProps;
  videoDuration?: string;
  actionLabel?: string;
  // Replaces (not merges with) the size-derived title classes when provided.
  titleClassName?: string;
  // For cards whose title is prose rather than a heading in the page outline.
  titleAs?: CardTitleTag;
};

export type CardComponentProps = Readonly<
  Omit<ComponentProps<"div">, "title"> &
    CardBodyProps & { link?: LinkProps; reverse?: boolean }
>;

const cardAuthorAvatarClassName = cn("size-20 shrink-0");

function resolveCommentBadgeSize(size?: CardSize): BadgeSize {
  return size === "md" ? "md" : "sm";
}

function resolveCardTitleClassName({
  isAuthor,
  isVideo,
  size,
}: Readonly<{
  isAuthor: boolean;
  isVideo: boolean;
  size?: CardSize;
}>) {
  if (isVideo) {
    return cn("heading-2xs-regular", "group-hover/card-link:underline");
  }
  if (isAuthor) {
    return cardAuthorTitleVariants({ size });
  }
  return cardTitleVariants({ size });
}

function resolveCardImageAspectClassName(
  imageAspectRatio: CardImageAspectRatio,
): string {
  switch (imageAspectRatio) {
    case "video":
      return "aspect-video";
    case "3/4":
      return "aspect-3/4";
    case "square":
      return "aspect-square";
    case "5/7":
      return "aspect-5/7";
  }
}

function resolveCardImageClassName({
  imageAspectRatio,
  imageClassName,
  imageLayout,
  size,
}: Readonly<{
  imageAspectRatio?: CardImageAspectRatio;
  imageClassName?: string;
  imageLayout: CardImageLayout;
  size: CardSize;
}>) {
  const aspectClassName = imageAspectRatio
    ? resolveCardImageAspectClassName(imageAspectRatio)
    : undefined;

  return cn(
    cardImageVariants({ imageLayout, size }),
    aspectClassName && "h-auto w-full",
    aspectClassName,
    imageClassName,
  );
}

const cardMagazineCoverFrameClassName = cn(
  "bg-bg-card-magazine-primary relative block aspect-3/4 w-full overflow-hidden rounded-sm",
  cardFocusLinkClassName,
);

type CardMediaProps = Readonly<{
  size: CardSize;
  imageLayout: CardImageLayout;
  imageAspectRatio?: CardImageAspectRatio;
  isVideo: boolean;
  isAuthor: boolean;
  isMagazineCover: boolean;
  image?: ImageProps;
  linkHref?: LinkProps["href"];
}>;

function CardMagazineCoverMedia({
  image,
  linkHref,
}: Readonly<Pick<CardMediaProps, "image" | "linkHref">>) {
  if (!image || !linkHref) {
    return null;
  }

  return (
    <Link
      aria-hidden="true"
      tabIndex={-1}
      className={cardMagazineCoverFrameClassName}
      href={linkHref}
    >
      <Image
        alt=""
        className={cn("object-cover", image.className)}
        fill
        sizes={image.sizes ?? "(max-width: 1024px) 50vw, 300px"}
        src={image.src}
      />
    </Link>
  );
}

function CardMedia({
  size,
  imageLayout,
  imageAspectRatio,
  isVideo,
  isAuthor,
  isMagazineCover,
  image,
  linkHref,
}: CardMediaProps) {
  if (!image) {
    return null;
  }
  if (isMagazineCover) {
    return <CardMagazineCoverMedia image={image} linkHref={linkHref} />;
  }
  if (isAuthor) {
    return (
      <span aria-hidden="true">
        <Avatar
          alt={image.alt}
          className={cardAuthorAvatarClassName}
          sizes={image.sizes}
          src={image.src}
        />
      </span>
    );
  }
  if (isVideo) {
    return (
      <div className={cardVideoVariants({ size })}>
        <Image
          {...image}
          alt=""
          className={cn("size-full object-cover", image.className)}
        />
      </div>
    );
  }
  return (
    <Image
      {...image}
      alt=""
      className={resolveCardImageClassName({
        imageAspectRatio,
        imageClassName: image.className,
        imageLayout,
        size,
      })}
    />
  );
}

type CardCopyProps = Readonly<{
  title: string;
  size?: CardSize;
  isVideo: boolean;
  isAuthor: boolean;
  isMagazineCover: boolean;
  eyebrow?: string;
  description?: string;
  authors?: BylineAuthor[];
  comments?: string;
  videoDuration?: string;
  linkHref?: LinkProps["href"];
  actionLabel?: string;
  titleClassName?: string;
  titleAs: CardTitleTag;
}>;

type CardCopyVisibility = Readonly<{
  showEyebrow: boolean;
  showDescription: boolean;
  showByline: boolean;
  showComments: boolean;
  showVideoBadge: boolean;
  showAction: boolean;
  showTitleLink: boolean;
}>;

function resolveCardCopyVisibility(props: CardCopyProps): CardCopyVisibility {
  const {
    eyebrow,
    description,
    authors,
    comments,
    isVideo,
    isAuthor,
    isMagazineCover,
    videoDuration,
    actionLabel,
    linkHref,
  } = props;
  const hasAuthors = Boolean(authors && authors.length > 0);

  return {
    showEyebrow: Boolean(eyebrow && !isVideo),
    showDescription: Boolean(
      description && !isVideo && !isAuthor && !isMagazineCover,
    ),
    showByline: Boolean(hasAuthors && !isVideo && !isMagazineCover),
    showComments: Boolean(comments && !isVideo && !isMagazineCover),
    showVideoBadge: Boolean(isVideo && videoDuration),
    showAction: Boolean(isMagazineCover && actionLabel && linkHref),
    showTitleLink: Boolean(linkHref && !isVideo),
  };
}

function resolveCardCopyTitleClassName(
  props: Readonly<
    Pick<
      CardCopyProps,
      "isMagazineCover" | "isAuthor" | "isVideo" | "size" | "titleClassName"
    >
  >,
) {
  const { isMagazineCover, isAuthor, isVideo, size, titleClassName } = props;

  if (titleClassName) {
    return titleClassName;
  }

  if (isMagazineCover) {
    return cn("heading-md-regular text-text-base-primary themelight");
  }

  return resolveCardTitleClassName({ isAuthor, isVideo, size });
}

const cardCopyStackClassName = cn("flex w-full min-w-0 flex-col items-start");
const cardCopyStackMagazineClassName = cn(
  cardCopyStackClassName,
  "gap-3 lg:gap-4",
);
const cardCopyStackDefaultClassName = cn(
  cardCopyStackClassName,
  "shrink-0 gap-2",
);

function CardCopy(props: CardCopyProps) {
  const {
    title,
    size,
    eyebrow,
    description,
    authors,
    comments,
    videoDuration,
    linkHref,
    actionLabel,
    isMagazineCover,
    titleAs: TitleTag,
  } = props;
  const visibility = resolveCardCopyVisibility(props);
  const titleClassName = resolveCardCopyTitleClassName(props);

  return (
    <div
      className={
        isMagazineCover
          ? cardCopyStackMagazineClassName
          : cardCopyStackDefaultClassName
      }
    >
      {visibility.showEyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <TitleTag className={titleClassName}>
        {linkHref && visibility.showTitleLink ? (
          <Link
            className={cn(cardFocusLinkClassName, "hover:underline")}
            href={linkHref}
          >
            {title}
          </Link>
        ) : (
          title
        )}
      </TitleTag>
      {videoDuration && visibility.showVideoBadge ? (
        <Badge
          label={videoDuration}
          size={resolveCommentBadgeSize(size)}
          variant="video"
        />
      ) : null}
      {visibility.showDescription ? (
        <p className={cardHeaderDescriptionVariants({ size })}>{description}</p>
      ) : null}
      {authors && visibility.showByline ? (
        <Byline authors={authors} intro="by" renderLinks={false} />
      ) : null}
      {comments && visibility.showComments ? (
        <Badge
          label={comments}
          size={resolveCommentBadgeSize(size)}
          variant="comments"
        />
      ) : null}
      {actionLabel && linkHref && visibility.showAction ? (
        <Link
          className={buttonVariants({ size: "md", variant: "primary" })}
          href={linkHref}
        >
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}

function CardBody({
  title,
  size,
  variant = defaultCardVariant,
  imageLayout = defaultCardImageLayout,
  imageAspectRatio,
  eyebrow,
  description,
  authors,
  comments,
  image,
  videoDuration,
  actionLabel,
  linkHref,
  titleClassName,
  titleAs = defaultCardTitleTag,
}: Readonly<CardBodyProps & { linkHref?: LinkProps["href"] }>) {
  const isVideo = variant === "video";
  const isAuthor = variant === "author";
  const isMagazineCover = variant === "magazineCover";
  const resolvedSize = size ?? defaultCardSize;
  const resolvedImageLayout = imageLayout ?? defaultCardImageLayout;
  const isHorizontalImageCard =
    variant === "image" &&
    (resolvedSize !== "md" || resolvedImageLayout === "mediaLeft");
  const copyColumnClassName =
    isHorizontalImageCard || (resolvedSize === "md" && isVideo)
      ? "min-w-0 flex-1"
      : undefined;

  return (
    <>
      <CardMedia
        image={image}
        imageAspectRatio={imageAspectRatio}
        imageLayout={resolvedImageLayout}
        isAuthor={isAuthor}
        isMagazineCover={isMagazineCover}
        isVideo={isVideo}
        linkHref={linkHref}
        size={resolvedSize}
      />
      <div className={copyColumnClassName}>
        <CardCopy
          actionLabel={actionLabel}
          authors={authors}
          comments={comments}
          description={description}
          eyebrow={eyebrow}
          isAuthor={isAuthor}
          isMagazineCover={isMagazineCover}
          isVideo={isVideo}
          linkHref={linkHref}
          size={size}
          title={title}
          titleAs={titleAs}
          titleClassName={titleClassName}
          videoDuration={videoDuration}
        />
      </div>
    </>
  );
}

export const Card = (props: CardComponentProps) => {
  const {
    className,
    imageLayout = defaultCardImageLayout,
    link,
    ref,
    reverse,
    size,
    variant = defaultCardVariant,
    ...rest
  } = props;
  const linkHref = link?.href;
  const rendersInternalLinks = Boolean(
    linkHref && usesInternalCardLinks(variant),
  );

  const mergedClassName = cn(
    cardShellVariants({ imageLayout, reverse, size, variant }),
    variant === "video" && "rounded-base",
    className,
  );

  const body = (
    <div ref={ref} className={mergedClassName} data-testid="card-root">
      <CardBody
        {...rest}
        imageLayout={imageLayout}
        linkHref={rendersInternalLinks ? linkHref : undefined}
        size={size}
        variant={variant}
      />
    </div>
  );

  if (rendersInternalLinks || !link) {
    return body;
  }

  return (
    <Link {...link} className={cardOuterLinkClassName}>
      {body}
    </Link>
  );
};

Card.displayName = "Card";
