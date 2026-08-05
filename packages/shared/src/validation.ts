const EMAIL_ADDRESS_PATTERN = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{1,24}$/;

export const isHttpUrl = (value: string): boolean => {
  if (value.length === 0) {
    return false;
  }

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

export const parseUrl = (value: string): URL | undefined => {
  if (!isHttpUrl(value)) {
    return undefined;
  }

  try {
    return new URL(value);
  } catch {
    return undefined;
  }
};

export const isEmailAddress = (value: string): boolean => {
  if (
    value.length === 0 ||
    value.startsWith("mailto:") ||
    value.includes("://")
  ) {
    return false;
  }

  return EMAIL_ADDRESS_PATTERN.test(value);
};

export const toMailtoHref = (email: string): `mailto:${string}` =>
  `mailto:${email}`;

export {
  isSupportedPodcastUrl,
  isSupportedVideoUrl,
  isUrlOnSupportedPlatforms,
  resolveSupportedPlatform,
  SUPPORTED_PODCAST_PLATFORMS,
  SUPPORTED_VIDEO_PLATFORMS,
  supportedPlatformsDescription,
  supportedPlatformUrlPlaceholder,
  unsupportedPlatformUrlMessage,
  validateSupportedPlatformUrl,
} from "./supported-platforms";

export type {
  SupportedPlatformDefinition,
  SupportedPodcastPlatformId,
  SupportedVideoPlatformId,
} from "./supported-platforms";
