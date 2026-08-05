import Link from "next/link";

import type { CategoryHeroDisplayStory } from "@/components/CategoryHeroContentPackage/CategoryHeroContentPackage.types";
import { CategoryHeroMediaFrame } from "@/components/CategoryHeroContentPackage/CategoryHeroMediaFrame";
import { Byline } from "@/components/ui/byline/byline";
import { cn } from "@/lib/cn";
import { wholeCardLinkClassName } from "@/lib/whole-card-link";

export type CategoryHeroFeatureCardProps = Readonly<
  CategoryHeroDisplayStory & { titleId?: string }
>;

export const CategoryHeroFeatureCard = ({
  title,
  href,
  authors,
  media,
  mediaType,
  duration,
  videoBadgeLabel,
  bylineIntro,
  titleId,
}: CategoryHeroFeatureCardProps) => {
  const isVideo = mediaType === "video";

  return (
    <article
      className={cn(
        "themedark text-text-base-primary group/card-link relative flex w-full flex-col pb-6",
        // The design system exposes this blue only as a border token.
        "bg-border-base-secondary",
        "-mx-(--grid-margin) w-auto md:mx-0 md:w-full",
        isVideo ? "gap-6 px-4 pt-4" : "gap-8 lg:gap-6",
      )}
      data-testid="category-hero-feature-card"
    >
      {media ? (
        <CategoryHeroMediaFrame
          aspect={isVideo ? "4/5" : "square"}
          className={
            isVideo
              ? undefined
              : "lg:border-border-base-secondary rounded-none lg:rounded-sm lg:border-(length:--spacing-4) lg:border-solid"
          }
          duration={duration}
          isVideo={isVideo}
          media={media}
          sizes="(max-width: 64rem) 100vw, 523px"
          videoBadgeLabel={videoBadgeLabel}
        />
      ) : null}
      <div
        className={cn(
          "flex w-full min-w-0 flex-col items-center",
          isVideo ? "gap-2" : "gap-6 lg:gap-5",
          !isVideo && "px-(--grid-margin) md:px-0",
        )}
      >
        <h2
          className="heading-lg-regular lg:heading-2xl-regular w-full text-center group-hover/card-link:underline"
          id={titleId}
        >
          <Link className={wholeCardLinkClassName} href={href}>
            {title}
          </Link>
        </h2>
        {authors?.length ? (
          <Byline
            authors={authors}
            className="relative z-10 text-center"
            intro={bylineIntro}
          />
        ) : null}
      </div>
    </article>
  );
};

CategoryHeroFeatureCard.displayName = "CategoryHeroFeatureCard";
