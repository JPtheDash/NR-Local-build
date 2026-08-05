import {
  createSanityImportImage,
  createSanitySlug,
  decodeHtmlEntities,
  deriveDocumentId,
  derivePortableTextKey,
  getMetaField,
  getPostField,
  getProjectionValue,
  type WpExtractItem,
} from "@nr/wordpress-to-sanity/transform";

import {
  MAGAZINE_ISSUE_TARGET_CONFIG,
  type MagazineIssueCoverImageImport,
  type MagazineIssueImportDocument,
} from "@/utils/magazine-issue/magazine-issue.config";
import { slugify } from "@/utils/taxonomy-mapping/taxonomy-mapping";

function asRecord(value: unknown): Record<string, unknown> | undefined {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return undefined;
}

function nonEmptyString(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

const ROMAN_DIGIT_VALUES: Record<string, number> = {
  I: 1,
  V: 5,
  X: 10,
  L: 50,
  C: 100,
  D: 500,
  M: 1000,
};

function romanToNumber(roman: string): number | undefined {
  let total = 0;
  let previous = 0;
  for (const char of [...roman.toUpperCase()].reverse()) {
    const value = ROMAN_DIGIT_VALUES[char];
    if (value === undefined) {
      return undefined;
    }
    total += value < previous ? -value : value;
    previous = value;
  }
  return total > 0 ? total : undefined;
}

// The `volume` meta reads like "VOLUME LXXVIII, NO. 6" with hand-typed
// variants (misspelled labels, stray spaces inside the numeral, "N0."). The
// numeral is found by token — the label words are never pure roman numerals.
function volumeAndIssueNumber(
  value: string | undefined,
): { volume: number; issueNumber: number } | undefined {
  if (value === undefined) {
    return undefined;
  }
  const romanParts: string[] = [];
  for (const token of value.toUpperCase().split(/[^A-Z0-9]+/)) {
    // A fused label+numeral ("VOLUMELXVIII") needs 2+ numeral chars so a
    // misspelled label's trailing roman letter ("VOLUM") isn't mistaken.
    const fused = /^VOL[A-Z]*?([IVXLCDM]{2,})$/.exec(token);
    if (token.length > 0 && /^[IVXLCDM]+$/.test(token)) {
      romanParts.push(token);
    } else if (fused !== null) {
      romanParts.push(fused[1]!);
    } else if (romanParts.length > 0) {
      break;
    }
  }
  const volume = romanToNumber(romanParts.join(""));
  const issueMatch = /N[O0]\.?\s*(\d+)/i.exec(value);
  if (volume === undefined || issueMatch === null) {
    return undefined;
  }
  return { volume, issueNumber: Number.parseInt(issueMatch[1]!, 10) };
}

// `publish_date` is a Unix timestamp on older issues and "YYYY-MM" on newer
// ones; the post date is the fallback.
function coverDate(
  publishDate: string | undefined,
  postDate: string | undefined,
): string | undefined {
  if (publishDate !== undefined) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(publishDate)) {
      return publishDate;
    }
    if (/^\d{4}-\d{2}$/.test(publishDate)) {
      return `${publishDate}-01`;
    }
    if (/^\d+$/.test(publishDate)) {
      const date = new Date(Number.parseInt(publishDate, 10) * 1000);
      if (!Number.isNaN(date.getTime())) {
        return date.toISOString().slice(0, 10);
      }
    }
  }
  return postDate?.slice(0, 10);
}

function coverImage(
  item: WpExtractItem,
  title: string,
): MagazineIssueCoverImageImport | undefined {
  const cover = asRecord(getProjectionValue(item, "cover"));
  if (cover === undefined) {
    return undefined;
  }
  const imageReference = asRecord(cover.image);
  const imageMeta = asRecord(imageReference?.meta) ?? imageReference;
  const relativePath = nonEmptyString(imageMeta?.["_wp_attached_file"]);
  const image =
    relativePath === undefined
      ? undefined
      : createSanityImportImage(relativePath);
  if (image === undefined) {
    return undefined;
  }
  const credit = nonEmptyString(cover.credit);
  return {
    _type: "heroImage",
    image,
    alt: decodeHtmlEntities(title),
    ...(credit !== undefined ? { caption: decodeHtmlEntities(credit) } : {}),
  };
}

// Featured articles reference migrated articles by slug. The references are
// weak because a featured post may itself be excluded from the migration.
function featuredArticles(
  item: WpExtractItem,
  documentId: string,
): MagazineIssueImportDocument["featuredArticles"] {
  const value = getProjectionValue(item, "featured-articles");
  if (!Array.isArray(value)) {
    return undefined;
  }
  const references = value.flatMap((entry) => {
    const post = asRecord(asRecord(entry)?.post);
    const slug = nonEmptyString(post?.post_name);
    if (slug === undefined) {
      return [];
    }
    return [
      {
        _type: "reference" as const,
        _key: derivePortableTextKey(documentId, "featuredArticles", slug),
        _ref: deriveDocumentId(
          MAGAZINE_ISSUE_TARGET_CONFIG.articleNamespace,
          slug,
        ),
        _weak: true,
      },
    ];
  });
  return references.length > 0 ? references : undefined;
}

// Issues without a title or slug can't form a document; returning null skips
// them so the chunk continues instead of failing.
export function transform(
  item: WpExtractItem,
): MagazineIssueImportDocument | null {
  const title = getPostField(item, "post_title");
  const slugCurrent = getPostField(item, "post_name");
  if (title === undefined || slugCurrent === undefined) {
    return null;
  }

  const documentId = deriveDocumentId(
    MAGAZINE_ISSUE_TARGET_CONFIG.documentNamespace,
    slugCurrent,
  );

  const decodedTitle = decodeHtmlEntities(title);
  const date = coverDate(
    getMetaField(item, "publish_date"),
    getPostField(item, "post_date"),
  );
  const volumeParts = volumeAndIssueNumber(getMetaField(item, "volume"));
  const image = coverImage(item, decodedTitle);
  const featured = featuredArticles(item, documentId);

  return {
    _type: "magazineIssue",
    _id: documentId,
    title: decodedTitle,
    slug: createSanitySlug(slugify(decodedTitle)),
    ...(date !== undefined ? { coverDate: date } : {}),
    ...(volumeParts !== undefined ? volumeParts : {}),
    ...(image !== undefined ? { coverImage: image } : {}),
    ...(featured !== undefined ? { featuredArticles: featured } : {}),
  };
}
