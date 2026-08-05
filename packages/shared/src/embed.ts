import {
  resolveSupportedPlatform,
  SUPPORTED_SOCIAL_PLATFORMS,
} from "./supported-platforms";
import type { SupportedSocialPlatformId } from "./supported-platforms";
import { isHttpUrl, parseUrl } from "./validation";

const IFRAME_SRC_PATTERN = /<iframe[^>]*\ssrc=["']([^"']+)["']/i;

export type ResolvedSocialEmbed =
  | Readonly<{
      platformId: "facebook";
      platformName: string;
      postId?: undefined;
    }>
  | Readonly<{
      platformId: Exclude<SupportedSocialPlatformId, "facebook">;
      platformName: string;
      postId: string;
    }>;

const extractSocialPostId = (
  platformId: Exclude<SupportedSocialPlatformId, "facebook">,
  parsed: URL,
): string | undefined => {
  if (platformId === "twitter") {
    return /\/status(?:es)?\/(\d+)/.exec(parsed.pathname)?.[1];
  }

  if (platformId === "instagram") {
    return /\/(?:p|reel|tv)\/([^/]+)/.exec(parsed.pathname)?.[1];
  }

  return /\/video\/(\d+)/.exec(parsed.pathname)?.[1];
};

export const getFacebookEmbedSrc = (url: string): string =>
  `https://www.facebook.com/plugins/post.php?href=${encodeURIComponent(
    url,
  )}&show_text=true&width=500`;

export const resolveSocialEmbed = (
  url: string,
): ResolvedSocialEmbed | undefined => {
  const platform = resolveSupportedPlatform(url, SUPPORTED_SOCIAL_PLATFORMS);
  const parsed = parseUrl(url);

  if (!platform || !parsed) {
    return undefined;
  }

  // Facebook's plugin wraps any post/video URL, so no post ID is required.
  if (platform.id === "facebook") {
    return { platformId: platform.id, platformName: platform.name };
  }

  const postId = extractSocialPostId(platform.id, parsed);

  return postId
    ? { platformId: platform.id, platformName: platform.name, postId }
    : undefined;
};

export const extractIframeSrc = (input: string): string | undefined => {
  const trimmed = input.trim();
  const candidate = IFRAME_SRC_PATTERN.exec(trimmed)?.[1] ?? trimmed;

  return isHttpUrl(candidate) ? candidate : undefined;
};
