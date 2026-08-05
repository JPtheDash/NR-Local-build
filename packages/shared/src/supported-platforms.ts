import { isHttpUrl } from "./validation";

export type SupportedPlatformDefinition = Readonly<{
  id: string;
  name: string;
  hostnames: readonly string[];
}>;

export const SUPPORTED_VIDEO_PLATFORMS = [
  {
    id: "youtube",
    name: "YouTube",
    hostnames: ["youtu.be", "youtube.com"],
  },
  {
    id: "vimeo",
    name: "Vimeo",
    hostnames: ["vimeo.com"],
  },
  {
    id: "aniview",
    name: "Aniview",
    hostnames: ["aniview.com"],
  },
  {
    id: "jwplayer",
    name: "JW Player",
    hostnames: ["cdn.jwplayer.com", "content.jwplatform.com"],
  },
  {
    id: "connatix",
    name: "Connatix",
    hostnames: ["connatix.com"],
  },
] as const satisfies readonly SupportedPlatformDefinition[];

export const SUPPORTED_PODCAST_PLATFORMS = [
  {
    id: "simplecast",
    name: "Simplecast",
    hostnames: ["simplecast.com"],
  },
] as const satisfies readonly SupportedPlatformDefinition[];

export const SUPPORTED_SOCIAL_PLATFORMS = [
  {
    id: "twitter",
    name: "X",
    hostnames: ["x.com", "twitter.com"],
  },
  {
    id: "instagram",
    name: "Instagram",
    hostnames: ["instagram.com"],
  },
  {
    id: "tiktok",
    name: "TikTok",
    hostnames: ["tiktok.com"],
  },
  {
    id: "facebook",
    name: "Facebook",
    hostnames: ["facebook.com", "fb.watch"],
  },
] as const satisfies readonly SupportedPlatformDefinition[];

export type SupportedVideoPlatformId =
  (typeof SUPPORTED_VIDEO_PLATFORMS)[number]["id"];

export type SupportedPodcastPlatformId =
  (typeof SUPPORTED_PODCAST_PLATFORMS)[number]["id"];

export type SupportedSocialPlatformId =
  (typeof SUPPORTED_SOCIAL_PLATFORMS)[number]["id"];

export const normalizeHostname = (hostname: string): string =>
  hostname.replace(/^www\./, "").toLowerCase();

const hostnameMatchesEntry = (hostname: string, entry: string): boolean => {
  const normalized = normalizeHostname(hostname);
  const normalizedEntry = normalizeHostname(entry);

  return (
    normalized === normalizedEntry || normalized.endsWith(`.${normalizedEntry}`)
  );
};

const hostnameMatchesPlatform = (
  hostname: string,
  platform: SupportedPlatformDefinition,
): boolean =>
  platform.hostnames.some((entry) => hostnameMatchesEntry(hostname, entry));

export const formatPlatformList = (
  platforms: readonly SupportedPlatformDefinition[],
): string => {
  const names = platforms.map((platform) => platform.name);

  if (names.length <= 1) {
    return names[0] ?? "";
  }

  if (names.length === 2) {
    return `${names[0]} and ${names[1]}`;
  }

  return `${names.slice(0, -1).join(", ")}, and ${names.at(-1)}`;
};

export const supportedPlatformsDescription = (
  platforms: readonly SupportedPlatformDefinition[],
): string => {
  const names = formatPlatformList(platforms);

  if (platforms.length === 1) {
    return `Supported platform: ${names}`;
  }

  return `Supported platforms: ${names}`;
};

export const unsupportedPlatformUrlMessage = (
  platforms: readonly SupportedPlatformDefinition[],
): string => `Enter a valid ${formatPlatformList(platforms)} URL`;

export const supportedPlatformUrlPlaceholder = (
  platforms: readonly SupportedPlatformDefinition[],
): string => `Add a ${formatPlatformList(platforms)} URL`;

export const resolveSupportedPlatform = <T extends SupportedPlatformDefinition>(
  url: string,
  platforms: readonly T[],
): T | undefined => {
  if (!isHttpUrl(url)) {
    return undefined;
  }

  try {
    const { hostname } = new URL(url);
    return platforms.find((platform) =>
      hostnameMatchesPlatform(hostname, platform),
    );
  } catch {
    return undefined;
  }
};

export const isUrlOnSupportedPlatforms = (
  value: string,
  platforms: readonly SupportedPlatformDefinition[],
): boolean => resolveSupportedPlatform(value, platforms) !== undefined;

export const validateSupportedPlatformUrl = (
  value: unknown,
  platforms: readonly SupportedPlatformDefinition[],
): true | string => {
  if (!value || typeof value !== "string") {
    return true;
  }

  return isUrlOnSupportedPlatforms(value, platforms)
    ? true
    : unsupportedPlatformUrlMessage(platforms);
};

export const isSupportedVideoUrl = (value: string): boolean =>
  isUrlOnSupportedPlatforms(value, SUPPORTED_VIDEO_PLATFORMS);

export const isSupportedPodcastUrl = (value: string): boolean =>
  isUrlOnSupportedPlatforms(value, SUPPORTED_PODCAST_PLATFORMS);

export const isSupportedSocialUrl = (value: string): boolean =>
  isUrlOnSupportedPlatforms(value, SUPPORTED_SOCIAL_PLATFORMS);
