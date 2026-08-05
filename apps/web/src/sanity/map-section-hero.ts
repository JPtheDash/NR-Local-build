import type {
  CategoryHeroContentPackageProps,
  CategoryHeroRailStory,
  CategoryHeroStory,
} from "@/components/CategoryHeroContentPackage/CategoryHeroContentPackage.types";
import type { SECTION_HUB_QUERY_RESULT } from "@nr/sanity/types";

import type { sanityImageToProps } from "@/sanity/image";
import {
  mapArticleCardBase,
  mapArticleCardEyebrow,
} from "@/sanity/map-article-card";

type BuildImage = typeof sanityImageToProps;

type SectionHub = NonNullable<SECTION_HUB_QUERY_RESULT["section"]>;
type SectionArticle = SectionHub["latestArticles"][number];

/** The package renders exactly three stories — a lead, a centre, and a rail. */
const HERO_SLOT_COUNT = 3;

// Each slot crops to a different aspect, so the media boxes differ by position.
const heroBox = { width: 523, height: 523 } as const;
const secondaryBox = { width: 500, height: 700 } as const;
const railBox = { width: 400, height: 300 } as const;

const isVideo = (article: SectionArticle) => article.articleType === "video";

function mapStory(
  article: SectionArticle,
  buildImage: BuildImage,
  box: Readonly<{ width: number; height: number }>,
): CategoryHeroStory | null {
  const base = mapArticleCardBase(article);
  if (!base) {
    return null;
  }

  const media = buildImage(article.heroImage, box);

  return {
    title: base.title,
    href: base.href,
    bylineLabel: "by",
    ...(base.authors.length > 0 ? { authors: base.authors } : {}),
    ...(media
      ? { media, mediaType: isVideo(article) ? "video" : "image" }
      : {}),
  };
}

function mapRailStory(
  article: SectionArticle,
  buildImage: BuildImage,
): CategoryHeroRailStory | null {
  const story = mapStory(article, buildImage, railBox);
  if (!story) {
    return null;
  }

  const eyebrow = mapArticleCardEyebrow(article.topics);
  return { ...story, ...(eyebrow ? { eyebrow } : {}) };
}

/**
 * Curated picks lead in the editor's order and the section's most recent
 * stories fill whatever slots are left, skipping anything already curated so a
 * pick never appears twice.
 */
export function selectSectionHeroArticles(
  curated: readonly SectionArticle[],
  latest: readonly SectionArticle[],
): SectionArticle[] {
  const selected = [...curated].slice(0, HERO_SLOT_COUNT);
  const taken = new Set(selected.map((article) => article._id));

  for (const article of latest) {
    if (selected.length === HERO_SLOT_COUNT) {
      break;
    }
    if (!taken.has(article._id)) {
      selected.push(article);
      taken.add(article._id);
    }
  }

  return selected;
}

/**
 * Returns null when the section cannot fill all three slots — the package has
 * no partial layout, so the page omits it rather than rendering a gap.
 */
export function mapSectionHero(
  section: Pick<SectionHub, "curatedHeroArticles" | "latestArticles">,
  buildImage: BuildImage,
): CategoryHeroContentPackageProps | null {
  const selected = selectSectionHeroArticles(
    section.curatedHeroArticles ?? [],
    section.latestArticles,
  );
  if (selected.length < HERO_SLOT_COUNT) {
    return null;
  }

  const [heroArticle, secondaryArticle, railArticle] = selected;
  const hero = heroArticle ? mapStory(heroArticle, buildImage, heroBox) : null;
  const secondary = secondaryArticle
    ? mapStory(secondaryArticle, buildImage, secondaryBox)
    : null;
  const rail = railArticle ? mapRailStory(railArticle, buildImage) : null;

  if (!hero || !secondary || !rail) {
    return null;
  }

  return { hero, secondary, rail };
}
