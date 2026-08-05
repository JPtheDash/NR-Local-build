import type {
  CategoryHeroContentPackageProps,
  CategoryHeroMedia,
  CategoryHeroRailStory,
  CategoryHeroStory,
} from "@/components/CategoryHeroContentPackage/CategoryHeroContentPackage.types";
import type { TopicHubStory } from "@/components/TopicHubPage/topic-hub-page-types";
import { sanityImageToProps } from "@/sanity/image";
import {
  mapArticleCardBase,
  mapArticleCardEyebrow,
} from "@/sanity/map-article-card";

export type TopicHeroPackageSlots = Pick<
  CategoryHeroContentPackageProps,
  "hero" | "secondary" | "rail"
>;

// The package fills exactly three slots, in this order.
const SLOT_COUNT = 3;
const MEDIA_BOX = { width: 600, height: 600 } as const;

const mapMedia = (story: TopicHubStory): CategoryHeroMedia | undefined => {
  const image = sanityImageToProps(story.heroImage, MEDIA_BOX);
  if (!image) {
    return undefined;
  }

  return {
    src: image.src,
    ...(image.sizes ? { sizes: image.sizes } : {}),
    ...(image.blurDataURL ? { blurDataURL: image.blurDataURL } : {}),
    ...(image.placeholder ? { placeholder: image.placeholder } : {}),
  };
};

const mapStory = (story: TopicHubStory): CategoryHeroStory | null => {
  const base = mapArticleCardBase(story);
  if (!base) {
    return null;
  }

  const media = mapMedia(story);

  return {
    title: base.title,
    href: base.href,
    bylineLabel: "by",
    ...(base.authors.length > 0 ? { authors: [...base.authors] } : {}),
    ...(media ? { media, mediaType: "image" as const } : {}),
  };
};

const toRailStory = (
  story: CategoryHeroStory,
  source: TopicHubStory,
): CategoryHeroRailStory => {
  const eyebrow = mapArticleCardEyebrow(source.topics);
  return { ...story, ...(eyebrow ? { eyebrow } : {}) };
};

/**
 * Curated stories lead in the order the editor picked them; the rest of the
 * three slots fill from the newest-first pool, skipping anything already used.
 * Returns null below three stories — the package requires all three slots and
 * cannot express a part-filled state.
 */
export function mapTopicHeroPackage(
  featuredStories: readonly TopicHubStory[] | null | undefined,
  latestStories: readonly TopicHubStory[] | null | undefined,
): TopicHeroPackageSlots | null {
  const curated = (featuredStories ?? []).slice(0, SLOT_COUNT);
  const usedIds = new Set(curated.map((story) => story._id));
  const pool = (latestStories ?? []).filter((story) => !usedIds.has(story._id));

  const sources = [...curated, ...pool];
  const slots: { story: CategoryHeroStory; source: TopicHubStory }[] = [];

  for (const source of sources) {
    if (slots.length === SLOT_COUNT) {
      break;
    }
    const story = mapStory(source);
    if (story) {
      slots.push({ story, source });
    }
  }

  if (slots.length < SLOT_COUNT) {
    return null;
  }

  const [hero, secondary, rail] = slots;
  return {
    hero: hero.story,
    secondary: secondary.story,
    rail: toRailStory(rail.story, rail.source),
  };
}
