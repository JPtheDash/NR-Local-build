import Redis from "ioredis";

import { env } from "@/env";

let client: Redis | null = null;

export function isValkeyConfigured(): boolean {
  return env.VALKEY_URL != null && env.VALKEY_URL.length > 0;
}

function getClient(): Redis {
  if (client == null) {
    const url = env.VALKEY_URL;
    if (url == null || url.length === 0) {
      throw new Error("Missing VALKEY_URL for the Valkey cache.");
    }
    client = new Redis(url, {
      connectTimeout: 5000,
      maxRetriesPerRequest: 1,
      ...(env.VALKEY_TLS_SERVERNAME == null
        ? {}
        : { tls: { servername: env.VALKEY_TLS_SERVERNAME } }),
    });
    // Without a listener, connection errors are unhandled 'error' events.
    client.on("error", (error: Error) => {
      // eslint-disable-next-line no-console -- server-side operational log
      console.error(`Valkey connection error: ${error.message}`);
    });
  }
  return client;
}

export async function valkeyCommand(
  command: [string, ...(string | number)[]],
): Promise<unknown> {
  const [name, ...args] = command;
  return getClient().call(name, ...args);
}
