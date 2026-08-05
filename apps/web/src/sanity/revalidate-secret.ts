import { env } from "@/env";

export function getRevalidateSecret(): string {
  const value = env.SANITY_REVALIDATE_SECRET;
  if (!value) {
    throw new Error(
      "Missing SANITY_REVALIDATE_SECRET. Set it in .env at the repo root.",
    );
  }
  return value;
}
