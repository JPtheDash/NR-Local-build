import {
  resolveSupportedPlatform,
  SUPPORTED_SOCIAL_PLATFORMS,
} from "@nr/shared/supported-platforms";
import { cacheLife } from "next/cache";
import { z } from "zod";

import { extractTextFromHtml } from "@/lib/extract-text-from-html";

export type SocialPostResult = Readonly<{
  text: string;
  authorName?: string;
  platformName: string;
}>;

const socialOembedResponseSchema = z.object({
  html: z.string().optional(),
  author_name: z.string().optional(),
  title: z.string().optional(),
});

// Public, tokenless oEmbed endpoints. Instagram and Facebook require an app
// token, so their posts fall back to a link card instead.
const SOCIAL_OEMBED_ENDPOINTS: Record<string, string> = {
  twitter: "https://publish.twitter.com/oembed",
  tiktok: "https://www.tiktok.com/oembed",
};

const FETCH_TIMEOUT_MS = 3_000;
const MAX_RESPONSE_BYTES = 100_000;

async function requestSocialOembed(
  endpoint: string,
  url: string,
  platformName: string,
): Promise<SocialPostResult | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const requestUrl = `${endpoint}?url=${encodeURIComponent(url)}&omit_script=true`;
    const response = await fetch(requestUrl, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      return null;
    }

    const body = await response.text();
    if (body.length > MAX_RESPONSE_BYTES) {
      return null;
    }

    const parsed = socialOembedResponseSchema.safeParse(JSON.parse(body));
    if (!parsed.success || !parsed.data.html) {
      return null;
    }

    const text = await extractTextFromHtml(parsed.data.html);
    if (text.length === 0) {
      return null;
    }

    return {
      text,
      authorName: parsed.data.author_name,
      platformName,
    };
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("Social oEmbed request failed", { url, error });
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * The post text behind a social embed, for surfaces that cannot run the
 * platform's embed script (the bundle PDF's quote cards).
 */
export async function fetchSocialPost(
  url: string,
): Promise<SocialPostResult | null> {
  "use cache: remote";

  const platform = resolveSupportedPlatform(url, SUPPORTED_SOCIAL_PLATFORMS);
  const endpoint = platform && SOCIAL_OEMBED_ENDPOINTS[platform.id];
  if (!platform || endpoint == null) {
    cacheLife("minutes");
    return null;
  }

  const result = await requestSocialOembed(endpoint, url, platform.name);
  if (result == null) {
    cacheLife("minutes");
  } else {
    cacheLife("days");
  }
  return result;
}
