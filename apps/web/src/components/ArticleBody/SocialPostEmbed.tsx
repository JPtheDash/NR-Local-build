"use client";

import Script from "next/script";
import { useCallback, useRef } from "react";

declare global {
  interface Window {
    twttr?: { widgets?: { load?: (element?: Element | null) => void } };
    instgrm?: { Embeds?: { process?: () => void } };
  }
}

export type ScriptSocialPlatform = "twitter" | "instagram" | "tiktok";

const scriptSrcFor = (platformId: ScriptSocialPlatform): string => {
  switch (platformId) {
    case "twitter":
      return "https://platform.twitter.com/widgets.js";
    case "instagram":
      return "https://www.instagram.com/embed.js";
    case "tiktok":
      return "https://www.tiktok.com/embed.js";
  }
};

type SocialPostEmbedProps = Readonly<{
  platformId: ScriptSocialPlatform;
  url: string;
  postId: string;
  fallbackLabel: string;
}>;

export const SocialPostEmbed = ({
  platformId,
  url,
  postId,
  fallbackLabel,
}: SocialPostEmbedProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // The embed scripts replace the blockquote with a correctly-sized iframe.
  // onReady fires once the script is available and on every remount, so a
  // client-side navigation re-renders the embed without a stale fixed height.
  const processEmbed = useCallback(() => {
    if (platformId === "twitter") {
      window.twttr?.widgets?.load?.(containerRef.current);
    } else if (platformId === "instagram") {
      window.instgrm?.Embeds?.process?.();
    }
  }, [platformId]);

  return (
    <figure ref={containerRef} className="my-8">
      {platformId === "twitter" && (
        <blockquote
          // eslint-disable-next-line better-tailwindcss/no-unknown-classes -- required by the X widgets.js embed script, not a Tailwind class
          className="twitter-tweet"
        >
          <a href={url}>{fallbackLabel}</a>
        </blockquote>
      )}
      {platformId === "instagram" && (
        <blockquote
          // eslint-disable-next-line better-tailwindcss/no-unknown-classes -- required by the Instagram embed.js script, not a Tailwind class
          className="instagram-media"
          data-instgrm-permalink={url}
          data-instgrm-version="14"
        >
          <a href={url}>{fallbackLabel}</a>
        </blockquote>
      )}
      {platformId === "tiktok" && (
        <blockquote
          // eslint-disable-next-line better-tailwindcss/no-unknown-classes -- required by the TikTok embed.js script, not a Tailwind class
          className="tiktok-embed"
          cite={url}
          data-video-id={postId}
        >
          <section>
            <a href={url}>{fallbackLabel}</a>
          </section>
        </blockquote>
      )}
      <Script
        src={scriptSrcFor(platformId)}
        strategy="lazyOnload"
        onReady={processEmbed}
      />
    </figure>
  );
};
