import { getAppUrl } from "@/lib/app-url";

export function buildWelcomePageUrl(): string {
  return `${getAppUrl()}/welcome`;
}

export function buildWelcomeUrlWithToken(token: string): string {
  return `${buildWelcomePageUrl()}?__clerk_ticket=${token}`;
}
