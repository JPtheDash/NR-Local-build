import type { PortableTextBlock } from "sanity";

import type {
  SanityImageAssetReference,
  SanityImageCrop,
  SanityImageDimensions,
  SanityImageHotspot,
} from "../../sanity.types";
import type { ArticleType } from "../lib/article/article-type";

export type ProjectionImage = Readonly<{
  _type?: "image";
  asset?: SanityImageAssetReference | Readonly<{ _id: string }> | null;
  hotspot?: SanityImageHotspot | null;
  crop?: SanityImageCrop | null;
  dimensions?: SanityImageDimensions | null;
  lqip?: string | null;
}>;

export type HeroImageProjection = Readonly<{
  alt?: string | null;
  image?: ProjectionImage | null;
}>;

export type AuthorBylineProjection = Readonly<{
  _id: string;
  firstName?: string | null;
  middleName?: string | null;
  lastName?: string | null;
  displayNameByline?: string | null;
  slug?: string | null;
}>;

export type AuthorProjection = AuthorBylineProjection &
  Readonly<{
    headshot?: unknown;
  }>;

export type AuthorCardProjection = AuthorBylineProjection &
  Readonly<{
    headshot?: Readonly<{
      asset?: Readonly<{ _id: string }> | null;
      hotspot?: SanityImageHotspot | null;
      crop?: SanityImageCrop | null;
    }> | null;
  }>;

export type ArticleBylineProjection = Readonly<{
  authors?: readonly (AuthorProjection | null)[] | null;
}>;

export type ArticleBylineSecondaryProjection = Readonly<{
  authors?: readonly (AuthorBylineProjection | null)[] | null;
}>;

export type TopicProjection = Readonly<{
  title?: string | null;
}>;

export type TopicWithSlugProjection = TopicProjection &
  Readonly<{
    slug?: string | null;
    parent?: Readonly<{
      slug?: string | null;
    }> | null;
  }>;

export type TopicWithIdProjection = TopicWithSlugProjection &
  Readonly<{
    _id: string;
  }>;

export type ArticleCardSectionProjection = Readonly<{
  slug?: string | null;
}>;

export type ArticleCardPodcastSeriesProjection = Readonly<{
  slug?: string | null;
}>;

export type ArticleCardProjection = Readonly<{
  _id: string;
  title?: string | null;
  slug?: string | null;
  articleType?: ArticleType | null;
  section?: ArticleCardSectionProjection | null;
  podcastSeries?: ArticleCardPodcastSeriesProjection | null;
  summaryDek?: PortableTextBlock[] | null;
  mobileSummaryDek?: PortableTextBlock[] | null;
  heroImage?: HeroImageProjection | null;
  byline?: ArticleBylineProjection | null;
  topics?: readonly (TopicProjection | null)[] | null;
}>;

export type ArticleListItemProjection = Readonly<{
  _id: string;
  title?: string | null;
  slug?: string | null;
  // Required to build the item's href; without them every row maps to null.
  articleType?: ArticleType | null;
  section?: ArticleCardSectionProjection | null;
  podcastSeries?: ArticleCardPodcastSeriesProjection | null;
  dek?: string | null;
  publicationDate?: string | null;
  heroImage?: HeroImageProjection | null;
  byline?: ArticleBylineProjection | null;
  topics?: readonly (TopicProjection | null)[] | null;
}>;

export type ArticleExpandableListItemProjection = ArticleListItemProjection &
  Readonly<{
    excerpt?: string | null;
    accessLevelTitle?: string | null;
    hasBody?: boolean | null;
  }>;

export type ArticleCardSecondaryProjection = Readonly<{
  _id: string;
  title?: string | null;
  slug?: string | null;
  articleType?: ArticleType | null;
  section?: ArticleCardSectionProjection | null;
  podcastSeries?: ArticleCardPodcastSeriesProjection | null;
  byline?: ArticleBylineSecondaryProjection | null;
  topics?: readonly (TopicWithSlugProjection | null)[] | null;
}>;

export type MagazineArchiveProjection = Readonly<{
  _id: string;
  title?: string | null;
  slug?: string | null;
  articleType?: ArticleType | null;
  section?: ArticleCardSectionProjection | null;
  podcastSeries?: ArticleCardPodcastSeriesProjection | null;
  publicationDate?: string | null;
  heroImage?: HeroImageProjection | null;
}>;
