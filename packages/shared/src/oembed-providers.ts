import {
  normalizeHostname,
  resolveSupportedPlatform,
} from "./supported-platforms";
import { isHttpUrl } from "./validation";

type OembedProviderDefinition = Readonly<{
  id: string;
  name: string;
  hostnames: readonly string[];
  endpoint: string;
  embedHosts: readonly string[];
}>;

// Allowlist of providers we resolve server-side via oEmbed. Each `endpoint` is
// a fixed, trusted URL we request with the post URL as a query param — never a
// user-controlled host — and `embedHosts` bounds the iframe `src` we will
// render back. Providers whose oEmbed returns a script/blockquote (X, TikTok)
// or requires an access token (Instagram, Facebook) are intentionally absent.
export const OEMBED_PROVIDERS = [
  {
    id: "youtube",
    name: "YouTube",
    hostnames: ["youtu.be", "youtube.com"],
    endpoint: "https://www.youtube.com/oembed",
    embedHosts: ["youtube.com", "youtube-nocookie.com"],
  },
  {
    id: "vimeo",
    name: "Vimeo",
    hostnames: ["vimeo.com"],
    endpoint: "https://vimeo.com/api/oembed.json",
    embedHosts: ["player.vimeo.com", "vimeo.com"],
  },
  {
    // Only open.spotify.com is oEmbed-resolvable. Spotify for Podcasters hosts
    // (creators./podcasters.spotify.com) serve ready-made iframe URLs the
    // endpoint rejects, so they must fall through to the direct-iframe path.
    id: "spotify",
    name: "Spotify",
    hostnames: ["open.spotify.com"],
    endpoint: "https://open.spotify.com/oembed",
    embedHosts: ["open.spotify.com"],
  },
  {
    id: "soundcloud",
    name: "SoundCloud",
    hostnames: ["soundcloud.com"],
    endpoint: "https://soundcloud.com/oembed",
    embedHosts: ["w.soundcloud.com"],
  },
  {
    id: "codepen",
    name: "CodePen",
    hostnames: ["codepen.io"],
    endpoint: "https://codepen.io/api/oembed",
    embedHosts: ["codepen.io"],
  },
  {
    id: "flickr",
    name: "Flickr",
    hostnames: ["flickr.com", "flic.kr"],
    endpoint: "https://www.flickr.com/services/oembed/",
    embedHosts: ["flickr.com", "embedr.flickr.com"],
  },
  {
    id: "dailymotion",
    name: "Dailymotion",
    hostnames: ["dailymotion.com", "dai.ly"],
    endpoint: "https://www.dailymotion.com/services/oembed",
    embedHosts: ["dailymotion.com", "geo.dailymotion.com"],
  },
  {
    id: "scribd",
    name: "Scribd",
    hostnames: ["scribd.com"],
    endpoint: "https://www.scribd.com/services/oembed",
    embedHosts: ["scribd.com"],
  },
] as const satisfies readonly OembedProviderDefinition[];

export type OembedProvider = (typeof OEMBED_PROVIDERS)[number];

export const resolveOembedProvider = (
  url: string,
): OembedProvider | undefined =>
  resolveSupportedPlatform(url, OEMBED_PROVIDERS);

export const buildOembedRequestUrl = (
  provider: OembedProvider,
  url: string,
): string => `${provider.endpoint}?url=${encodeURIComponent(url)}&format=json`;

export const isAllowedOembedEmbedSrc = (
  src: string,
  embedHosts: readonly string[],
): boolean => {
  if (!isHttpUrl(src)) {
    return false;
  }

  try {
    const { protocol, hostname } = new URL(src);
    if (protocol !== "https:") {
      return false;
    }

    const host = normalizeHostname(hostname);
    return embedHosts.some((entry) => {
      const normalizedEntry = normalizeHostname(entry);
      return host === normalizedEntry || host.endsWith(`.${normalizedEntry}`);
    });
  } catch {
    return false;
  }
};
