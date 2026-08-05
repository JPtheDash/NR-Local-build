import { extractIframeSrc } from "@nr/shared/embed";
import {
  buildOembedRequestUrl,
  isAllowedOembedEmbedSrc,
  resolveOembedProvider,
} from "@nr/shared/oembed-providers";
import type { OembedProvider } from "@nr/shared/oembed-providers";
import { cacheLife } from "next/cache";
import { z } from "zod";

export type OembedResult = Readonly<{
  iframeSrc: string;
  width?: number;
  height?: number;
  title?: string;
  thumbnailUrl?: string;
}>;

const oembedResponseSchema = z.object({
  html: z.string().optional(),
  width: z.number().optional(),
  height: z.number().optional(),
  title: z.string().optional(),
  thumbnail_url: z.url().optional(),
});

// oEmbed payloads for a given URL are effectively immutable, so hits live long;
// misses live briefly so a flaky provider recovers quickly without hammering it.
const HIT_CACHE = { stale: 300, revalidate: 86_400, expire: 604_800 };
const MISS_CACHE = { stale: 60, revalidate: 300, expire: 600 };
const FETCH_TIMEOUT_MS = 3_000;
const MAX_RESPONSE_BYTES = 100_000;

async function requestOembed(
  provider: OembedProvider,
  url: string,
): Promise<OembedResult | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(buildOembedRequestUrl(provider, url), {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      return null;
    }

    const declaredLength = Number(response.headers.get("content-length"));
    if (
      Number.isFinite(declaredLength) &&
      declaredLength > MAX_RESPONSE_BYTES
    ) {
      return null;
    }

    const body = await response.text();
    if (body.length > MAX_RESPONSE_BYTES) {
      return null;
    }

    const parsed = oembedResponseSchema.safeParse(JSON.parse(body));
    if (!parsed.success || !parsed.data.html) {
      return null;
    }

    const iframeSrc = extractIframeSrc(parsed.data.html);
    if (
      !iframeSrc ||
      !isAllowedOembedEmbedSrc(iframeSrc, provider.embedHosts)
    ) {
      return null;
    }

    return {
      iframeSrc,
      width: parsed.data.width,
      height: parsed.data.height,
      title: parsed.data.title,
      thumbnailUrl: parsed.data.thumbnail_url,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchOembed(url: string): Promise<OembedResult | null> {
  "use cache: remote";

  const provider = resolveOembedProvider(url);
  if (!provider) {
    cacheLife(MISS_CACHE);
    return null;
  }

  const result = await requestOembed(provider, url);
  if (!result) {
    cacheLife(MISS_CACHE);
    return null;
  }

  cacheLife(HIT_CACHE);
  return result;
}
