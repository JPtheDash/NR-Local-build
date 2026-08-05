import { env } from "@/env";
import { createAppleNewsClient } from "@/lib/apple-news/client";
import type {
  AppleNewsClient,
  AppleNewsClientConfig,
} from "@/lib/apple-news/client";

let cachedClient: AppleNewsClient | undefined;

function getAppleNewsConfig(): AppleNewsClientConfig | undefined {
  if (
    !env.APPLE_NEWS_CHANNEL_ID ||
    !env.APPLE_NEWS_API_KEY_ID ||
    !env.APPLE_NEWS_API_SECRET
  ) {
    return undefined;
  }
  return {
    channelId: env.APPLE_NEWS_CHANNEL_ID,
    keyId: env.APPLE_NEWS_API_KEY_ID,
    secret: env.APPLE_NEWS_API_SECRET,
  };
}

export function isAppleNewsConfigured(): boolean {
  return getAppleNewsConfig() !== undefined;
}

export function getAppleNewsClient(): AppleNewsClient {
  const config = getAppleNewsConfig();
  if (!config) {
    throw new Error(
      "Missing APPLE_NEWS_CHANNEL_ID / APPLE_NEWS_API_KEY_ID / APPLE_NEWS_API_SECRET. Set them in .env at the repo root.",
    );
  }
  cachedClient ??= createAppleNewsClient(config);
  return cachedClient;
}
