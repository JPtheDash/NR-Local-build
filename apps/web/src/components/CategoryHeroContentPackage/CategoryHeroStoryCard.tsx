import Link from "next/link";

import type { CategoryHeroDisplayStory } from "@/components/CategoryHeroContentPackage/CategoryHeroContentPackage.types";
import { CategoryHeroMediaFrame } from "@/components/CategoryHeroContentPackage/CategoryHeroMediaFrame";
import { Byline } from "@/components/ui/byline/byline";
import { wholeCardLinkClassName } from "@/lib/whole-card-link";

export type CategoryHeroStoryCardProps = Readonly<CategoryHeroDisplayStory>;

export const CategoryHeroStoryCard = ({
  title,
  href,
  authors,
  media,
  mediaType,
  duration,
  videoBadgeLabel,
  bylineIntro,
}: CategoryHeroStoryCardProps) => {
  const isVideo = mediaType === "video";

  return (
    <article
      className="group/card-link relative flex w-full min-w-0 flex-col gap-4"
      data-testid="category-hero-story-card"
    >
      <div className="flex w-full min-w-0 flex-col gap-3">
        <h3 className="heading-md-regular group-hover/card-link:underline">
          <Link className={wholeCardLinkClassName} href={href}>
            {title}
          </Link>
        </h3>
        {authors?.length ? (
          <Byline
            authors={authors}
            className="relative z-10"
            intro={bylineIntro}
          />
        ) : null}
      </div>
      {media ? (
        <CategoryHeroMediaFrame
          aspect={isVideo ? "9/16" : "5/7"}
          duration={duration}
          isVideo={isVideo}
          media={media}
          sizes="(max-width: 64rem) 100vw, 412px"
          videoBadgeLabel={videoBadgeLabel}
        />
      ) : null}
    </article>
  );
};

CategoryHeroStoryCard.displayName = "CategoryHeroStoryCard";
