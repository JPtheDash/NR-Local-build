import { Client } from "recurly";

import { env } from "@/env";

export const DEFAULT_CURRENCY = "USD";

let cachedClient: Client | undefined;

export type RecurlyMutateOptions = {
  idempotencyKey: string;
};

type RecurlyRequestOptions = {
  headers?: Record<string, string>;
};

export function isRecurlyConfigured(): boolean {
  return Boolean(env.RECURLY_API_KEY);
}

export function getRecurlyWebhookKey(): string | undefined {
  return env.RECURLY_WEBHOOK_KEY;
}

export function getRecurlyClient(): Client {
  const apiKey = env.RECURLY_API_KEY;
  if (!isRecurlyConfigured() || apiKey == null) {
    throw new Error(
      "Missing RECURLY_API_KEY. Set it in .env at the repo root.",
    );
  }
  cachedClient ??= new Client(apiKey);
  return cachedClient;
}

export function recurlyCodeId(code: string): string {
  return `code-${code}`;
}

export function getIdempotencyKeyHeaders(
  options: RecurlyMutateOptions,
): RecurlyRequestOptions {
  return { headers: { "Idempotency-Key": options.idempotencyKey } };
}
