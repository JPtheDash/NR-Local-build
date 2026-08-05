import type { PortableTextBlock } from "@sanity/types";
import type { SocialMediaAccount } from "@nr/sanity/types";
import {
  deriveDocumentId,
  derivePortableTextKey,
  decodeHtmlEntities,
  getMetaReferenceField,
  getMetaField,
  getPostField,
  createSanityImportImage,
  createSanitySlug,
  convertWpHtmlToBlocks,
  getWpPostId,
  type WpExtractItem,
} from "@nr/wordpress-to-sanity/transform";
import authorUserFallbackConfig from "@/config/author-user-fallback.json";
import {
  AUTHOR_TARGET_CONFIG,
  type PersonImportDocument,
} from "@/utils/author/author.config";
import { isAuthorBlacklisted } from "@/utils/author/author-blacklist";

export type AuthorUserFallbackRow = {
  slug: string;
  firstName: string | null;
  lastName: string | null;
  displayNameByline: string | null;
};

const AUTHOR_USER_FALLBACK_ROWS =
  authorUserFallbackConfig as AuthorUserFallbackRow[];

type SocialMediaPlatform = NonNullable<SocialMediaAccount["platform"]>;

const SOCIAL_META_MAPPINGS = [
  { metaKey: "cap-user_email", platform: "email" },
  { metaKey: "cap-twitter", platform: "twitter" },
  { metaKey: "cap-website", platform: "website" },
] as const satisfies ReadonlyArray<{
  metaKey: string;
  platform: SocialMediaPlatform;
}>;

function stripCapPostNamePrefix(value: string): string {
  return value.startsWith("cap-") ? value.slice(4) : value;
}

function decodeOptionalEntities(value: string | undefined): string | undefined {
  return value === undefined ? undefined : decodeHtmlEntities(value);
}

function authorSlugFromItem(item: WpExtractItem): string {
  const postName = getPostField(item, "post_name");
  if (postName === undefined) {
    throw new Error(
      `Author post_name is required for WordPress post ID ${String(getWpPostId(item))}`,
    );
  }
  return stripCapPostNamePrefix(postName);
}

function extractAuthorHeadshot(
  item: WpExtractItem,
): PersonImportDocument["headshot"] {
  const relativePath =
    getMetaReferenceField(item, "headshot", "_wp_attached_file") ??
    getMetaReferenceField(item, "thumbnail", "_wp_attached_file");
  if (relativePath === undefined) {
    return undefined;
  }
  return createSanityImportImage(relativePath);
}

function extractPortableTextFromMeta(
  item: WpExtractItem,
  metaKey: string,
  keyPrefix: string,
): PortableTextBlock[] | undefined {
  const html = getMetaField(item, metaKey);
  if (html === undefined) {
    return undefined;
  }
  const blocks = convertWpHtmlToBlocks(html, keyPrefix);
  return blocks.length > 0 ? blocks : undefined;
}

function normalizeSocialAccountUrl(
  platform: SocialMediaPlatform,
  value: string,
): string {
  const trimmed = value.trim();
  if (platform === "twitter") {
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
      return trimmed;
    }
    const handle = trimmed.replace(/^@/, "");
    return `https://www.twitter.com/${handle}`;
  }
  return trimmed;
}

function extractSocialMediaAccounts(
  item: WpExtractItem,
  documentId: string,
): PersonImportDocument["socialMediaAccounts"] {
  const accounts = SOCIAL_META_MAPPINGS.flatMap(({ metaKey, platform }) => {
    const rawValue = getMetaField(item, metaKey);
    if (rawValue === undefined) {
      return [];
    }
    return [
      {
        _type: "socialMediaAccount" as const,
        _key: derivePortableTextKey(documentId, "social", platform),
        platform,
        url: normalizeSocialAccountUrl(platform, rawValue),
      },
    ];
  });

  return accounts.length > 0 ? accounts : undefined;
}

export function transform(item: WpExtractItem): PersonImportDocument | null {
  if (isAuthorBlacklisted(item)) {
    return null;
  }

  const slugCurrent = authorSlugFromItem(item);
  const documentId = deriveDocumentId(
    AUTHOR_TARGET_CONFIG.documentNamespace,
    slugCurrent,
  );

  return {
    _type: "person",
    _id: documentId,
    slug: createSanitySlug(slugCurrent),
    firstName: decodeOptionalEntities(getMetaField(item, "cap-first_name")),
    lastName: decodeOptionalEntities(getMetaField(item, "cap-last_name")),
    displayNameByline: decodeOptionalEntities(
      getMetaField(item, "cap-display_name"),
    ),
    headshot: extractAuthorHeadshot(item),
    shortBio: extractPortableTextFromMeta(
      item,
      "cap-blurb",
      derivePortableTextKey(documentId, "shortBio"),
    ),
    bio: extractPortableTextFromMeta(
      item,
      "cap-description",
      derivePortableTextKey(documentId, "bio"),
    ),
    socialMediaAccounts: extractSocialMediaAccounts(item, documentId),
    displayInAuthorsList: getMetaField(item, "display-author-archive") === "1",
  };
}

// WordPress can credit a byline to a real user account with no matching
// guest-author post, so `transform()` above never produces a person for
// them (it only walks guest-author posts) — yet `articleByline` still
// builds a reference keyed off the same stripped slug. Synthesized directly
// from wp_users data: name fields only, no headshot/bio/social (those only
// exist on guest-author posts).
export function authorDocumentFromFallbackRow(
  row: AuthorUserFallbackRow,
): PersonImportDocument {
  return {
    _type: "person",
    _id: deriveDocumentId(AUTHOR_TARGET_CONFIG.documentNamespace, row.slug),
    slug: createSanitySlug(row.slug),
    ...(row.firstName !== null ? { firstName: row.firstName } : {}),
    ...(row.lastName !== null ? { lastName: row.lastName } : {}),
    ...(row.displayNameByline !== null
      ? { displayNameByline: row.displayNameByline }
      : {}),
  };
}

export const authorUserFallbackDocuments: readonly PersonImportDocument[] =
  AUTHOR_USER_FALLBACK_ROWS.map(authorDocumentFromFallbackRow);
