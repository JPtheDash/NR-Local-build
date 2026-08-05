import type { AppleNewsClient } from "@/lib/apple-news/client";
import { getAppleNewsClient } from "@/lib/apple-news/config";

export type AppleNewsSectionSummary = {
  id: string;
  name: string;
  isDefault: boolean;
  url: string;
};

const CACHE_TTL_MS = 5 * 60 * 1000;

type SectionsCache = {
  sections: AppleNewsSectionSummary[];
  expiresAt: number;
};

const cacheHolder: { current: SectionsCache | undefined } = {
  current: undefined,
};

export const clearSectionsCache = (): void => {
  cacheHolder.current = undefined;
};

export type ListSectionsDeps = {
  appleNews?: AppleNewsClient;
  now?: () => number;
};

const storeCache = (
  sections: AppleNewsSectionSummary[],
  expiresAt: number,
): void => {
  cacheHolder.current = { sections, expiresAt };
};

export async function listAppleNewsSections(
  deps: ListSectionsDeps = {},
): Promise<AppleNewsSectionSummary[]> {
  const now = deps.now?.() ?? Date.now();
  const cached = cacheHolder.current;
  if (cached !== undefined && cached.expiresAt > now) {
    return cached.sections;
  }
  const appleNews = deps.appleNews ?? getAppleNewsClient();
  const apiSections = await appleNews.listSections();
  const sections = apiSections.map((section) => ({
    id: section.id,
    name: section.name,
    isDefault: section.isDefault === true,
    url: section.links.self,
  }));
  storeCache(sections, now + CACHE_TTL_MS);
  return sections;
}
