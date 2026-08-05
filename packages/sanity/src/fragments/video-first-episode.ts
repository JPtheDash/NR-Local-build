import { heroImageWithLqipProjection } from "./hero-image";

const videoFirstSeriesProjection = /* groq */ `
  _id,
  _type,
  title,
  "slug": slug.current,
  coverArt {
    ${heroImageWithLqipProjection}
  }
`;

// Media articles (articleType video/podcast) act as the episodes of a series.
export const videoFirstEpisodeProjection = /* groq */ `
  _id,
  title,
  "slug": slug.current,
  articleType,
  episodeNumber,
  duration,
  "featuredVideo": coalesce(featuredVideo.url, featuredVideo.file.asset->url),
  "featuredVideoOrientation": featuredVideo.orientation,
  "videoUrl": null,
  "audioFileUrl": simplecastPodcast.simplecastMp3Url,
  heroImage {
    ${heroImageWithLqipProjection}
  },
  "podcastSeries": podcastSeries-> {
    ${videoFirstSeriesProjection}
  },
  "videoSeries": videoSeries-> {
    ${videoFirstSeriesProjection}
  },
  "presenter": presenter-> {
    _id,
    displayNameByline,
    firstName,
    lastName,
    headshot
  },
  "guests": guests[]-> {
    _id,
    displayNameByline,
    firstName,
    lastName,
    headshot
  }
`;
