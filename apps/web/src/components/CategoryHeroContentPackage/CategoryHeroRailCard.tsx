import Link from "next/link";

import type { CategoryHeroDisplayRailStory } from "@/components/CategoryHeroContentPackage/CategoryHeroContentPackage.types";
import { CategoryHeroMediaFrame } from "@/components/CategoryHeroContentPackage/CategoryHeroMediaFrame";
import { Eyebrow } from "@/components/Eyebrow/Eyebrow";
import { Byline } from "@/components/ui/byline/byline";
import { cn } from "@/lib/cn";
import { wholeCardLinkClassName } from "@/lib/whole-card-link";

export type CategoryHeroRailCardProps = Readonly<CategoryHeroDisplayRailStory>;

export const CategoryHeroRailCard = ({
  title,
  href,
  authors,
  media,
  mediaType,
  duration,
  videoBadgeLabel,
  bylineIntro,
  eyebrow,
  contributors,
}: CategoryHeroRailCardProps) => {
  const isVideo = mediaType === "video";

  return (
    <article
      className={cn(
        "group/card-link relative flex w-full min-w-0 items-start",
        isVideo ? "flex-col gap-3" : "gap-4 lg:flex-col",
      )}
      data-testid="category-hero-rail-card"
    >
      {media ? (
        <CategoryHeroMediaFrame
          aspect={isVideo ? "16/9" : "square"}
          className={isVideo ? undefined : "w-20 lg:aspect-4/3 lg:w-full"}
          contributors={contributors}
          duration={duration}
          isVideo={isVideo}
          media={media}
          sizes={isVideo ? "(max-width: 64rem) 100vw, 300px" : "80px"}
          videoBadgeLabel={videoBadgeLabel}
        />
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-3 lg:w-full lg:flex-none">
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <h3
          className={cn(
            "group-hover/card-link:underline",
            isVideo
              ? "heading-md-regular"
              : "heading-sm-regular lg:heading-md-regular",
          )}
        >
          <Link className={wholeCardLinkClassName} href={href}>
            {title}
          </Link>
        </h3>
        {/* Video rail cards credit people through the contributor avatars on the frame, so the text byline is suppressed. */}
        {!isVideo && authors?.length ? (
          <Byline
            authors={authors}
            className="relative z-10"
            intro={bylineIntro}
          />
        ) : null}
      </div>
    </article>
  );
};

CategoryHeroRailCard.displayName = "CategoryHeroRailCard";
