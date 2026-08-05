import { articleCardProjection } from "./article-card";

// A vertical video article rendered as a playable card: the article card fields
// plus the runtime label and the video source the player resolves (any platform).
export const videoArticleCardProjection = /* groq */ `
  ${articleCardProjection},
  duration,
  featuredVideo {
    url,
    "fileUrl": file.asset->url,
    orientation
  }
`;
