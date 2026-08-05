import { getT } from "next-i18next/server";

import { CategoryHeroContentPackageDisplay } from "@/components/CategoryHeroContentPackage/CategoryHeroContentPackageDisplay";
import type {
  CategoryHeroContentPackageProps,
  CategoryHeroStory,
} from "@/components/CategoryHeroContentPackage/CategoryHeroContentPackage.types";
import { buildSpokenDuration } from "@/lib/spoken-duration";

type Translate = Awaited<ReturnType<typeof getT>>["t"];

const resolveVideoBadgeLabel = (story: CategoryHeroStory, t: Translate) =>
  story.mediaType === "video" && story.duration
    ? t("videoBadgeLabel", {
        spokenDuration: buildSpokenDuration(story.duration, t),
      })
    : undefined;

export const CategoryHeroContentPackage = async ({
  hero,
  secondary,
  rail,
  ...rest
}: CategoryHeroContentPackageProps) => {
  const { t: tByline } = await getT("byline", { lng: "en" });
  const { t: tDuration } = await getT("media-duration", { lng: "en" });

  return (
    <CategoryHeroContentPackageDisplay
      hero={{
        ...hero,
        bylineIntro: tByline(hero.bylineLabel),
        videoBadgeLabel: resolveVideoBadgeLabel(hero, tDuration),
      }}
      rail={{
        ...rail,
        bylineIntro: tByline(rail.bylineLabel),
        videoBadgeLabel: resolveVideoBadgeLabel(rail, tDuration),
      }}
      secondary={{
        ...secondary,
        bylineIntro: tByline(secondary.bylineLabel),
        videoBadgeLabel: resolveVideoBadgeLabel(secondary, tDuration),
      }}
      {...rest}
    />
  );
};

CategoryHeroContentPackage.displayName = "CategoryHeroContentPackage";
