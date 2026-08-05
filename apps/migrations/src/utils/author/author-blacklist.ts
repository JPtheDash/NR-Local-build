import authorBlacklistConfig from "@/config/author-blacklist.json";
import {
  getMetaField,
  getPostField,
  type WpExtractItem,
} from "@nr/wordpress-to-sanity/transform";

type AuthorBlacklistEntry = {
  slug: string | number | null;
  displayNameByline: string | number;
};

function normalizeBlacklistText(value: string | number): string {
  return String(value);
}

function stripCapPostNamePrefix(value: string): string {
  return value.startsWith("cap-") ? value.slice(4) : value;
}

function addSlugVariants(slugs: Set<string>, slug: string): void {
  slugs.add(slug);
  if (slug.startsWith("cap-")) {
    slugs.add(slug.slice(4));
    return;
  }
  slugs.add(`cap-${slug}`);
}

function buildAuthorBlacklistLookup(entries: readonly AuthorBlacklistEntry[]): {
  slugs: ReadonlySet<string>;
  displayNames: ReadonlySet<string>;
} {
  const slugs = new Set<string>();
  const displayNames = new Set<string>();

  for (const entry of entries) {
    if (entry.slug === null) {
      displayNames.add(normalizeBlacklistText(entry.displayNameByline));
      continue;
    }

    addSlugVariants(slugs, normalizeBlacklistText(entry.slug));
  }

  return { slugs, displayNames };
}

const {
  slugs: BLACKLISTED_AUTHOR_SLUGS,
  displayNames: BLACKLISTED_AUTHOR_DISPLAY_NAMES,
} = buildAuthorBlacklistLookup(authorBlacklistConfig.blacklist);

/** Match a single author by its slug and/or display name against the blacklist. */
export function isBlacklistedAuthor(opts: {
  slug?: string;
  name?: string;
}): boolean {
  const { slug, name } = opts;
  if (slug !== undefined) {
    if (BLACKLISTED_AUTHOR_SLUGS.has(slug)) {
      return true;
    }
    if (BLACKLISTED_AUTHOR_SLUGS.has(stripCapPostNamePrefix(slug))) {
      return true;
    }
  }
  if (name !== undefined && BLACKLISTED_AUTHOR_DISPLAY_NAMES.has(name)) {
    return true;
  }
  return false;
}

export function isAuthorBlacklisted(item: WpExtractItem): boolean {
  return isBlacklistedAuthor({
    slug: getPostField(item, "post_name"),
    name: getMetaField(item, "cap-display_name"),
  });
}
