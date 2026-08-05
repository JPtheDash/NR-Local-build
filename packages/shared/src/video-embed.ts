import {
  resolveSupportedPlatform,
  SUPPORTED_VIDEO_PLATFORMS,
} from "./supported-platforms";
import { parseUrl } from "./validation";

const YOUTUBE_ID_PATTERN = /^[\w-]{6,}$/;

export const extractYouTubeVideoId = (url: string): string | undefined => {
  const parsed = parseUrl(url);
  if (
    !parsed ||
    resolveSupportedPlatform(url, SUPPORTED_VIDEO_PLATFORMS)?.id !== "youtube"
  ) {
    return undefined;
  }

  const candidate = parsed.hostname.endsWith("youtu.be")
    ? parsed.pathname.split("/", 2)[1]
    : (parsed.searchParams.get("v") ??
      /\/(?:embed|shorts|live)\/([\w-]+)/.exec(parsed.pathname)?.[1]);

  return candidate && YOUTUBE_ID_PATTERN.test(candidate)
    ? candidate
    : undefined;
};

export const extractVimeoVideoId = (url: string): string | undefined => {
  if (
    resolveSupportedPlatform(url, SUPPORTED_VIDEO_PLATFORMS)?.id !== "vimeo"
  ) {
    return undefined;
  }

  const parsed = parseUrl(url);
  return parsed
    ? /(?:^|\/)(\d+)(?:$|\/)/.exec(parsed.pathname)?.[1]
    : undefined;
};

// Aniview content ids share the 24-char hex shape of its publisher/channel ids.
const ANIVIEW_ID_PATTERN = /[a-f\d]{24}/i;

/**
 * Best-effort Aniview content id from an aniview.com URL: a 24-char hex id
 * anywhere in the URL, else a `v`/`id` query param, else the last path segment.
 * TODO(NR-187): confirm the exact URL/id shape against a migrated value.
 */
export const extractAniviewVideoId = (url: string): string | undefined => {
  if (
    resolveSupportedPlatform(url, SUPPORTED_VIDEO_PLATFORMS)?.id !== "aniview"
  ) {
    return undefined;
  }

  const parsed = parseUrl(url);
  if (!parsed) {
    return undefined;
  }

  const queryId = parsed.searchParams.get("v") ?? parsed.searchParams.get("id");
  const pathId = parsed.pathname.split("/").findLast(Boolean);
  return ANIVIEW_ID_PATTERN.exec(url)?.[0] ?? queryId ?? pathId ?? undefined;
};

// Connatix media ids are bare GUIDs — the shape the legacy theme stored in
// its `connatix-video-id` post meta and what the Connatix player's `mediaId`
// expects. Direct vid.connatix.com file URLs are deliberately NOT treated as
// ids: they name a single rendition, and keep playing natively.
const CONNATIX_MEDIA_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const isConnatixVideoId = (value: string): boolean =>
  CONNATIX_MEDIA_ID_PATTERN.test(value.trim());

/** The Connatix media id when `value` is a bare id, else undefined. */
export const extractConnatixVideoId = (value: string): string | undefined => {
  const trimmed = value.trim();
  return CONNATIX_MEDIA_ID_PATTERN.test(trimmed) ? trimmed : undefined;
};

type VideoEmbedOptions = Readonly<{
  autoplay?: boolean;
}>;

/**
 * Embed player URL for supported hosted-video platforms, or undefined for
 * anything else (including direct media file URLs, which play natively).
 */
export const resolveVideoEmbedSrc = (
  url: string,
  { autoplay = false }: VideoEmbedOptions = {},
): string | undefined => {
  const autoplayParam = autoplay ? "1" : "0";
  // Browsers only honour autoplay on a muted player, so mute when autoplaying —
  // matching native playback, which also autoplays muted.
  const youTubeMuteParams = autoplay ? "&mute=1&playsinline=1" : "";
  const vimeoMuteParams = autoplay ? "&muted=1&playsinline=1" : "";

  const youTubeId = extractYouTubeVideoId(url);
  if (youTubeId) {
    return `https://www.youtube-nocookie.com/embed/${youTubeId}?autoplay=${autoplayParam}${youTubeMuteParams}&rel=0`;
  }

  const vimeoId = extractVimeoVideoId(url);
  if (vimeoId) {
    return `https://player.vimeo.com/video/${vimeoId}?autoplay=${autoplayParam}${vimeoMuteParams}`;
  }

  if (
    resolveSupportedPlatform(url, SUPPORTED_VIDEO_PLATFORMS)?.id === "jwplayer"
  ) {
    return url;
  }

  return undefined;
};

type VideoEmbedSource = Readonly<{ url?: string; fileUrl?: string }>;

export type ResolvedVideoEmbed =
  | Readonly<{ kind: "jwplayer"; url: string }>
  | Readonly<{ kind: "aniview"; url: string }>
  | Readonly<{ kind: "connatix"; mediaId: string }>
  | Readonly<{ kind: "player"; src: string }>;

/**
 * Resolves a `videoEmbed` file/url pair to how it should be rendered. JW
 * Player and Aniview both need a bespoke player mounted from `url` rather than
 * react-player, so they can only be detected from `url` — a Sanity file is
 * never one of their URLs, so checking `fileUrl` first and falling through is
 * unambiguous either way. Connatix is entered as a bare media id, which
 * mounts the Connatix player (the player id — and with it the ad set-up —
 * comes from env); a direct vid.connatix.com file URL instead falls through
 * to the default `player` kind and plays natively.
 */
export const resolveVideoEmbedSource = ({
  url,
  fileUrl,
}: VideoEmbedSource): ResolvedVideoEmbed | undefined => {
  if (!fileUrl && url) {
    if (
      resolveSupportedPlatform(url, SUPPORTED_VIDEO_PLATFORMS)?.id ===
      "jwplayer"
    ) {
      return { kind: "jwplayer", url };
    }

    // A resolvable content id proves the url is a playable Aniview video (not,
    // say, the bare homepage); the player still consumes the full url.
    if (extractAniviewVideoId(url)) {
      return { kind: "aniview", url };
    }

    const connatixMediaId = extractConnatixVideoId(url);
    if (connatixMediaId) {
      return { kind: "connatix", mediaId: connatixMediaId };
    }
  }

  const src = fileUrl ?? url;
  return src ? { kind: "player", src } : undefined;
};
