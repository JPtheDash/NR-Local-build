import { createClient } from "next-sanity";

import { env } from "@/env";
import { apiVersion, dataset, projectId } from "@/sanity/env";
import { getToken } from "@/sanity/token";

export type SanityReadClient = {
  fetch<T>(query: string, params?: Record<string, unknown>): Promise<T>;
};

export type SanityPatchOperations = {
  set?: Record<string, unknown>;
  unset?: string[];
};

export type SanityWriteClient = {
  patch(
    documentId: string,
    operations: SanityPatchOperations,
  ): { commit(): Promise<unknown> };
};

const buildClient = (token: string) =>
  createClient({
    projectId,
    dataset,
    apiVersion,
    token,
    useCdn: false,
    perspective: "raw",
    stega: false,
  });

let cachedReadClient: SanityReadClient | undefined;
let cachedWriteClient: SanityWriteClient | undefined;

export function getAppleNewsReadClient(): SanityReadClient {
  const token = env.SANITY_API_WRITE_TOKEN ?? getToken();
  cachedReadClient ??= buildClient(token);
  return cachedReadClient;
}

export function getAppleNewsWriteClient(): SanityWriteClient {
  if (!env.SANITY_API_WRITE_TOKEN) {
    throw new Error("SANITY_API_WRITE_TOKEN missing");
  }
  cachedWriteClient ??= buildClient(env.SANITY_API_WRITE_TOKEN);
  return cachedWriteClient;
}
