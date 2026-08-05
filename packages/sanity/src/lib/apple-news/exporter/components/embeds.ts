import { extractIframeSrc } from "@nr/shared/embed";
import {
  resolveSupportedPlatform,
  SUPPORTED_SOCIAL_PLATFORMS,
} from "@nr/shared/supported-platforms";
import { parseUrl } from "@nr/shared/validation";

import type { AnfComponent } from "../anf-types";
import type { AppleNewsPdfEmbedBlock } from "../input-types";
import type { AnfRegistry } from "../registry";
import { registerComponentLayout } from "../registry";
import { escapeHtml } from "../rich-text";

const EMBED_PROVIDER_NAMES = new Map([
  ["infogram", "Infogram"],
  ["soundcloud", "SoundCloud"],
  ["spotify", "Spotify"],
  ["scribd", "Scribd"],
  ["datawrapper", "Datawrapper"],
  ["flourish", "Flourish"],
]);

const GENERIC_PROVIDER_FALLBACK = "the original site";

const normalizedHostname = (url: string): string | undefined =>
  parseUrl(url)?.hostname.replace(/^(www|m|mobile)\./, "");

export const parseYouTubeVideoId = (url: string): string | undefined => {
  const parsed = parseUrl(url);
  if (parsed === undefined) {
    return undefined;
  }
  const host = normalizedHostname(url) ?? "";
  if (host === "youtu.be") {
    return parsed.pathname.split("/").find(Boolean);
  }
  if (host !== "youtube.com" && host !== "youtube-nocookie.com") {
    return undefined;
  }
  if (parsed.pathname === "/watch") {
    return parsed.searchParams.get("v") ?? undefined;
  }
  return /^\/(?:shorts|embed|live|v)\/([^/]+)/.exec(parsed.pathname)?.[1];
};

export const parseVimeoVideoId = (url: string): string | undefined => {
  const host = normalizedHostname(url);
  if (
    host === undefined ||
    (host !== "vimeo.com" && !host.endsWith(".vimeo.com"))
  ) {
    return undefined;
  }
  return /\/(\d+)/.exec(parseUrl(url)?.pathname ?? "")?.[1];
};

const buildWebVideoComponent = (
  embedUrl: string,
  registry: AnfRegistry,
): AnfComponent => ({
  role: "embedwebvideo",
  aspectRatio: 1.777,
  URL: embedUrl,
  layout: registerComponentLayout(registry, "embed-web-video-layout", {
    margin: { top: 18, bottom: 18 },
  }),
});

export const providerNameForUrl = (url: string): string => {
  const host = normalizedHostname(url) ?? "";
  const match = [...EMBED_PROVIDER_NAMES].find(([key]) => host.includes(key));
  return match?.[1] ?? GENERIC_PROVIDER_FALLBACK;
};

export const buildGenericEmbedComponent = ({
  url,
  title,
  registry,
  providerName,
}: {
  url: string;
  title?: string;
  registry: AnfRegistry;
  providerName?: string;
}): AnfComponent => ({
  role: "container",
  layout: registerComponentLayout(registry, "embed-generic-layout", {
    margin: { top: 15, bottom: 15 },
  }),
  components: [
    ...(title === undefined || title === ""
      ? []
      : [{ role: "heading2", text: escapeHtml(title), format: "html" }]),
    {
      role: "body",
      text: `<a href="${escapeHtml(url)}">View on ${escapeHtml(
        providerName ?? providerNameForUrl(url),
      )}.</a>`,
      format: "html",
      textStyle: { fontSize: 14 },
    },
  ],
});

export const buildVideoEmbedComponent = ({
  url,
  registry,
}: {
  url: string;
  registry: AnfRegistry;
}): AnfComponent => {
  const youTubeId = parseYouTubeVideoId(url);
  if (youTubeId !== undefined) {
    return buildWebVideoComponent(
      `https://www.youtube.com/embed/${youTubeId}`,
      registry,
    );
  }
  const vimeoId = parseVimeoVideoId(url);
  if (vimeoId !== undefined) {
    return buildWebVideoComponent(
      `https://player.vimeo.com/video/${vimeoId}`,
      registry,
    );
  }
  return buildGenericEmbedComponent({ url, registry });
};

const normalizeTweetUrl = (url: string): string | undefined => {
  const parsed = parseUrl(url);
  const match = /^\/([^/]+)\/status(?:es)?\/(\d+)/.exec(parsed?.pathname ?? "");
  if (match === null) {
    return undefined;
  }
  return `https://twitter.com/${match[1]}/status/${match[2]}`;
};

export const buildSocialEmbedComponent = ({
  url,
  registry,
}: {
  url: string;
  registry: AnfRegistry;
}): AnfComponent => {
  const host = normalizedHostname(url) ?? "";
  const platform = resolveSupportedPlatform(url, SUPPORTED_SOCIAL_PLATFORMS);
  if (platform?.id === "twitter") {
    // The tweet role only accepts twitter.com status URLs, so x.com is normalized.
    const tweetUrl = normalizeTweetUrl(url);
    if (tweetUrl !== undefined) {
      return {
        role: "tweet",
        URL: tweetUrl,
        layout: registerComponentLayout(registry, "tweet-layout", {
          margin: { top: 30, bottom: 30 },
        }),
      };
    }
    return buildGenericEmbedComponent({ url, registry });
  }
  // instagr.am and fb.com are WP-plugin aliases missing from the shared table.
  if (platform?.id === "instagram" || host === "instagr.am") {
    return { role: "instagram", URL: url };
  }
  if (platform?.id === "tiktok") {
    return { role: "tiktok", URL: url };
  }
  if (platform?.id === "facebook" || host === "fb.com") {
    return { role: "facebook_post", URL: url };
  }
  if (host === "podcasts.apple.com") {
    return { role: "podcast", URL: url };
  }
  return buildGenericEmbedComponent({ url, registry });
};

export const buildEmbedBlockComponent = ({
  embed,
  title,
  registry,
}: {
  embed: string;
  title?: string;
  registry: AnfRegistry;
}): AnfComponent | undefined => {
  const src = extractIframeSrc(embed);
  if (src === undefined) {
    return undefined;
  }
  const youTubeId = parseYouTubeVideoId(src);
  if (youTubeId !== undefined) {
    return buildWebVideoComponent(
      `https://www.youtube.com/embed/${youTubeId}`,
      registry,
    );
  }
  const vimeoId = parseVimeoVideoId(src);
  if (vimeoId !== undefined) {
    return buildWebVideoComponent(
      `https://player.vimeo.com/video/${vimeoId}`,
      registry,
    );
  }
  return buildGenericEmbedComponent({ url: src, title, registry });
};

export const buildPdfEmbedComponent = ({
  block,
  registry,
}: {
  block: AppleNewsPdfEmbedBlock;
  registry: AnfRegistry;
}): AnfComponent | undefined => {
  const url = block.fileUrl ?? block.scribdUrl;
  if (url === undefined || url === "") {
    return undefined;
  }
  return buildGenericEmbedComponent({
    url,
    title: block.title,
    registry,
    ...(block.scribdUrl !== undefined && block.fileUrl === undefined
      ? { providerName: "Scribd" }
      : {}),
  });
};
