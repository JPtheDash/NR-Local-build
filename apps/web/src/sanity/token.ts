import { env } from "@/env";

export function getToken(): string {
  const value = env.SANITY_API_READ_TOKEN;
  if (!value) {
    throw new Error(
      "Missing SANITY_API_READ_TOKEN. Set it in .env at the repo root.",
    );
  }
  return value;
}
