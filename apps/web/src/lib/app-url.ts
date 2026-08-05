import { env } from "@/env";

export function getAppUrl(): string {
  const url = env.NEXT_PUBLIC_SITE_URL;
  if (url == null || url.length === 0) {
    throw new Error(
      "Missing NEXT_PUBLIC_SITE_URL. Set it in .env at the repo root.",
    );
  }
  return url.replace(/\/$/, "");
}
