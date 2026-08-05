/** @vitest-environment node */

import { personDisplayName } from "@nr/sanity/lib/person/person-display-name";
import { buildAuthorPath } from "@nr/sanity/lib/urls/build-author-path";
import { buildTopicPath } from "@nr/sanity/lib/urls/build-topic-path";
import type { GLOBAL_SETTINGS_QUERY_RESULT } from "@nr/sanity/types";
import { flatMapDefined } from "@nr/shared/flat-map-defined";
import { trimToOptional } from "@nr/shared/trim-to-optional";
import { stegaClean } from "next-sanity";

import type { ButtonSize } from "@/components/Button/button-variants";
import type {
  CtaLink,
  ExpandedMenu,
  GlobalNavigationProps,
  MagazinePromo,
  MenuItem,
  NavArticleCard,
  NavAuthor,
  NavAuthorsListSlot,
  NavColumn,
  NavExpandedMenuSlot,
  NavFeaturedSlot,
  NavLinksListSlot,
  NavLinksListSlotType,
  NavigationCtaRole,
  GlobalNavigationCtaButtonVariant,
  PrimaryMenu,
  PrimaryMenuItem,
} from "@/components/GlobalNavigation/GlobalNavigation.types";
import { mapArticleCardBase } from "@/sanity/map-article-card";
import { mapAuthors } from "@/sanity/map-authors";

type GlobalNavigationDocument = NonNullable<
  NonNullable<GLOBAL_SETTINGS_QUERY_RESULT>["globalnavigation"]
>;

type SanityNavLink = NonNullable<GlobalNavigationDocument["topLinks"]>[number];

type SanityL1Topic = NonNullable<
  GlobalNavigationDocument["collapsedCategories"]
>[number];

type SanityL2Topic = NonNullable<
  NonNullable<SanityL1Topic>["l2Topics"]
>[number];

type SanityNavColumn = NonNullable<
  NonNullable<GlobalNavigationDocument["expandedMenu"]>["columns"]
>[number];

type SanityExpandedMenuSlot = NonNullable<SanityNavColumn["slot1"]>;

type SanityTopicReference = NonNullable<
  NonNullable<SanityExpandedMenuSlot["topics"]>[number]
>;

type SanityAuthorPerson = NonNullable<
  NonNullable<SanityExpandedMenuSlot["authors"]>[number]
>;

type SanityLargeLink = NonNullable<
  NonNullable<SanityExpandedMenuSlot["largeLinks"]>[number]
>;

type SanityTextLink = NonNullable<
  NonNullable<SanityExpandedMenuSlot["textLinks"]>[number]
>;

type SanityFeaturedArticle = NonNullable<
  NonNullable<SanityExpandedMenuSlot["articles"]>[number]
>;

type SanityMagazineIssue = NonNullable<SanityExpandedMenuSlot["magazineIssue"]>;

type SanityPromoLink = NonNullable<
  NonNullable<GlobalNavigationDocument["promoLinks"]>[number]
>;

const emptyExpandedMenu: ExpandedMenu = { columns: [] };

const defaultPromoLinkSize: ButtonSize = "sm";

const mapNavLinks = (links: SanityNavLink[] | null | undefined): MenuItem[] =>
  flatMapDefined(links, mapTextLink);

const mapTextLink = (
  link: SanityTextLink | SanityNavLink | SanityLargeLink | null | undefined,
): MenuItem | null => {
  if (link == null) {
    return null;
  }

  const label = trimToOptional(link.label);
  const href = trimToOptional(link.href);

  if (label == null || href == null) {
    return null;
  }

  return {
    label,
    href,
    openInNewTab: link.openInNewTab ?? undefined,
  };
};

const mapLargeLink = (link: SanityLargeLink): MenuItem | null => {
  if (link._type === "navImageLink") {
    const label = trimToOptional(link.label);
    const href = trimToOptional(link.href);

    if (label == null || href == null || link.image == null) {
      return null;
    }

    return {
      label,
      href,
      openInNewTab: link.openInNewTab ?? undefined,
      image: link.image,
      imageAlt: label,
    };
  }

  return mapTextLink(link);
};

const mapTopicToMenuItem = (
  title: string | null | undefined,
  slug: string | null | undefined,
): MenuItem | null => {
  const label = trimToOptional(title);
  const trimmedSlug = trimToOptional(slug);

  if (label == null || trimmedSlug == null) {
    return null;
  }

  const href = buildTopicPath(trimmedSlug);

  if (href == null) {
    return null;
  }

  return { label, href };
};

const mapTopicReference = (topic: SanityTopicReference): MenuItem | null =>
  mapTopicToMenuItem(topic.title, topic.slug);

const resolveAuthorFields = (
  person: SanityAuthorPerson,
): Readonly<{
  firstName: string;
  lastName: string;
  name: string;
}> | null => {
  const firstName = stegaClean(person.firstName ?? "").trim();
  const middleName = stegaClean(person.middleName ?? "").trim();
  const lastName = stegaClean(person.lastName ?? "").trim();
  const displayNameByline = stegaClean(person.displayNameByline ?? "").trim();

  const name = personDisplayName({
    firstName,
    middleName,
    lastName,
    displayNameByline,
  }).trim();

  if (name.length === 0) {
    return null;
  }

  return {
    firstName,
    lastName,
    name,
  };
};

const mapPersonToAuthor = (person: SanityAuthorPerson): NavAuthor | null => {
  const authorFields = resolveAuthorFields(person);

  if (authorFields == null) {
    return null;
  }

  const href = buildAuthorPath(person.slug?.current);

  if (href == null) {
    return null;
  }

  const { firstName, lastName, name } = authorFields;

  return {
    firstName,
    lastName,
    name,
    href,
    image: person.headshot ?? undefined,
    imageAlt: name,
  };
};

const mapFeaturedArticle = (
  article: SanityFeaturedArticle,
): NavArticleCard | null => {
  const base = mapArticleCardBase(article);

  if (base == null) {
    return null;
  }

  const authors = mapAuthors(article.byline);
  const byline = authors[0]?.name;

  return {
    title: base.title,
    href: base.href,
    ...(byline != null && byline.length > 0 ? { byline } : {}),
    ...(article.heroImage?.image == null
      ? {}
      : {
          image: article.heroImage.image,
          imageAlt:
            stegaClean(article.heroImage.alt ?? "").trim() || base.title,
        }),
  };
};

const mapMagazineIssuePromo = (
  issue: SanityMagazineIssue,
): MagazinePromo | null => {
  const issueLabel = issue.title?.trim();

  if (issueLabel == null || issueLabel.length === 0) {
    return null;
  }

  const headline = issue.coverLines?.trim();
  const coverImageAlt = stegaClean(issue.coverImage?.alt ?? "").trim();

  return {
    title: issueLabel,
    issueLabel,
    ...(headline != null && headline.length > 0 ? { headline } : {}),
    href: "/magazine",
    ...(issue.coverImage?.image == null
      ? { coverImageAlt: `${issueLabel} cover` }
      : {
          coverImage: issue.coverImage.image,
          coverImageAlt:
            coverImageAlt.length > 0 ? coverImageAlt : `${issueLabel} cover`,
        }),
  };
};

const mapLinksListSlot = (
  slot: SanityExpandedMenuSlot,
  type: NavLinksListSlotType,
  links: MenuItem[],
): NavLinksListSlot | null => {
  if (slot.slotType !== type) {
    return null;
  }

  if (links.length === 0) {
    return null;
  }

  return {
    type,
    title: trimToOptional(slot.label),
    links,
  };
};

const mapAuthorsListSlot = (
  slot: SanityExpandedMenuSlot,
): NavAuthorsListSlot | null => {
  if (slot.slotType !== "authorsList") {
    return null;
  }

  const authors = flatMapDefined(slot.authors, mapPersonToAuthor);

  if (authors.length === 0) {
    return null;
  }

  return {
    type: "authorsList",
    title: trimToOptional(slot.label),
    authors,
  };
};

const mapFeaturedSlot = (
  slot: SanityExpandedMenuSlot,
): NavFeaturedSlot | null => {
  if (slot.slotType !== "featured") {
    return null;
  }

  const articles = flatMapDefined(slot.articles, mapFeaturedArticle);

  if (articles.length === 0) {
    return null;
  }

  const magazinePromo =
    slot.magazineIssue == null
      ? null
      : mapMagazineIssuePromo(slot.magazineIssue);

  return {
    type: "featured",
    title: trimToOptional(slot.label),
    ...(slot.image == null ? {} : { image: slot.image }),
    articles,
    ...(magazinePromo == null ? {} : { magazinePromo }),
  };
};

const mapExpandedMenuSlot = (
  slot: SanityExpandedMenuSlot | null | undefined,
): NavExpandedMenuSlot | null => {
  if (slot?.slotType == null) {
    return null;
  }

  switch (slot.slotType) {
    case "topicsList": {
      return mapLinksListSlot(
        slot,
        "topicsList",
        flatMapDefined(slot.topics, mapTopicReference),
      );
    }
    case "authorsList": {
      return mapAuthorsListSlot(slot);
    }
    case "largeLinksList": {
      return mapLinksListSlot(
        slot,
        "largeLinksList",
        flatMapDefined(slot.largeLinks, mapLargeLink),
      );
    }
    case "smallLinksList": {
      return mapLinksListSlot(
        slot,
        "smallLinksList",
        flatMapDefined(slot.textLinks, mapTextLink),
      );
    }
    case "featured": {
      return mapFeaturedSlot(slot);
    }
    default: {
      return null;
    }
  }
};

const mapNavColumn = (column: SanityNavColumn): NavColumn | null => {
  const slot1 = mapExpandedMenuSlot(column.slot1);

  if (slot1 == null) {
    return null;
  }

  const slot2 = mapExpandedMenuSlot(column.slot2);

  return slot2 == null ? { slot1 } : { slot1, slot2 };
};

const mapExpandedMenu = (
  expandedMenu: GlobalNavigationDocument["expandedMenu"] | undefined,
): ExpandedMenu => {
  const mappedColumns = flatMapDefined(expandedMenu?.columns, mapNavColumn);

  if (mappedColumns.length === 0) {
    return emptyExpandedMenu;
  }

  return { columns: mappedColumns };
};

const mapL2TopicLink = (topic: SanityL2Topic): MenuItem | null =>
  mapTopicToMenuItem(topic.title, topic.slug);

const mapL1TopicToPrimaryMenuItem = (
  topic: SanityL1Topic,
): PrimaryMenuItem | null => {
  if (topic == null) {
    return null;
  }

  const label = trimToOptional(topic.title);
  const slug = trimToOptional(topic.slug);

  if (label == null || slug == null) {
    return null;
  }

  const sectionHref = buildTopicPath(slug);

  if (sectionHref == null) {
    return null;
  }

  const children = flatMapDefined(topic.l2Topics, mapL2TopicLink);

  return {
    label,
    sectionHref,
    children,
  };
};

const mapPrimaryMenu = (
  collapsedCategories: SanityL1Topic[] | null | undefined,
): PrimaryMenu[] =>
  flatMapDefined(collapsedCategories, mapL1TopicToPrimaryMenuItem);

const resolvePromoLinkRole = (
  role: SanityPromoLink["role"],
): NavigationCtaRole => {
  if (role === "subscribe" || role === "donate" || role === "link") {
    return role;
  }

  return "link";
};

const resolveDefaultPromoLinkVariant = (
  role: NavigationCtaRole,
): GlobalNavigationCtaButtonVariant => {
  if (role === "subscribe") {
    return "primary";
  }

  return "tertiary";
};

const resolvePromoLinkVariant = (
  link: SanityPromoLink,
  role: NavigationCtaRole,
): GlobalNavigationCtaButtonVariant => {
  const variant = link.buttonVariant;

  if (
    variant === "primary" ||
    variant === "secondary" ||
    variant === "tertiary"
  ) {
    return variant;
  }

  return resolveDefaultPromoLinkVariant(role);
};

const resolvePromoLinkSize = (link: SanityPromoLink): ButtonSize => {
  const size = link.buttonSize;

  if (size === "sm" || size === "md" || size === "lg") {
    return size;
  }

  return defaultPromoLinkSize;
};

const mapPromoLink = (link: SanityPromoLink): CtaLink | null => {
  const label = link.label?.trim();
  const href = link.href?.trim();

  if (
    label == null ||
    label.length === 0 ||
    href == null ||
    href.length === 0
  ) {
    return null;
  }

  const role = resolvePromoLinkRole(link.role);

  return {
    label,
    href,
    role,
    variant: resolvePromoLinkVariant(link, role),
    size: resolvePromoLinkSize(link),
  };
};

const mapPromoLinks = (
  promoLinks: SanityPromoLink[] | null | undefined,
): CtaLink[] => flatMapDefined(promoLinks, mapPromoLink);

export function mapSanityGlobalNavigationToProps(
  data: GLOBAL_SETTINGS_QUERY_RESULT,
): GlobalNavigationProps {
  const globalNavigation = data?.globalnavigation;

  return {
    utilityMenu: mapNavLinks(globalNavigation?.topLinks),
    primaryMenu: mapPrimaryMenu(globalNavigation?.collapsedCategories),
    expandedMenu: mapExpandedMenu(globalNavigation?.expandedMenu),
    ctaLinks: mapPromoLinks(globalNavigation?.promoLinks),
  };
}
