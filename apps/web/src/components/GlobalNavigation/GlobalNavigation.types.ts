import type { SanityImageSource } from "@sanity/image-url";
import type { ReactNode } from "react";

import type {
  ButtonSize,
  ButtonVariant,
} from "@/components/Button/button-variants";

export type MenuItem = Readonly<{
  label: string;
  href: string;
  openInNewTab?: boolean;
  image?: SanityImageSource;
  imageAlt?: string;
}>;

export type NavArticleCard = Readonly<{
  title: string;
  href: string;
  eyebrow?: string;
  byline?: string;
  image?: SanityImageSource;
  imageUrl?: string;
  imageAlt?: string;
}>;

export type { MenuItem as GlobalNavigationPrimaryLink };

export type PrimaryMenuItem = Readonly<{
  label: string;
  sectionHref: string;
  children: MenuItem[];
}>;

export type NavigationCtaRole = "subscribe" | "donate" | "link";

export type GlobalNavigationCtaButtonVariant = Extract<
  ButtonVariant,
  "primary" | "secondary" | "tertiary"
>;

export type CtaLink = Readonly<{
  label: string;
  href: string;
  size: ButtonSize;
  variant: GlobalNavigationCtaButtonVariant;
  role: NavigationCtaRole;
}>;

export type PrimaryMenu = MenuItem | PrimaryMenuItem;

export type NavAuthor = Readonly<{
  firstName: string;
  lastName: string;
  name: string;
  href: string;
  image?: SanityImageSource;
  imageUrl?: string;
  imageAlt?: string;
}>;

export type NavLinksListSlot = Readonly<{
  type: "topicsList" | "largeLinksList" | "smallLinksList";
  title?: string;
  links: MenuItem[];
}>;

export type NavAuthorsListSlot = Readonly<{
  type: "authorsList";
  title?: string;
  authors: NavAuthor[];
}>;

export type NavFeaturedSlot = Readonly<{
  type: "featured";
  title?: string;
  image?: SanityImageSource;
  articles: NavArticleCard[];
  magazinePromo?: MagazinePromo;
}>;

export type NavExpandedMenuSlot =
  NavLinksListSlot | NavAuthorsListSlot | NavFeaturedSlot;

export type NavLinksListSlotType = Extract<
  NavExpandedMenuSlot,
  NavLinksListSlot
>["type"];

export type NavColumn = Readonly<{
  slot1: NavExpandedMenuSlot;
  slot2?: NavExpandedMenuSlot;
}>;

export type ExpandedMenu = Readonly<{
  columns: NavColumn[];
}>;

export type MagazinePromo = Readonly<{
  title: string;
  issueLabel: string;
  headline?: string;
  description?: string;
  href: string;
  coverImage?: SanityImageSource;
  coverImageUrl?: string;
  coverImageAlt: string;
}>;

export type GlobalNavigationAuth = Readonly<{
  signedIn: boolean;
  userName?: string;
  signInHref?: string;
  accountHref?: string;
}>;

export type Layout = "default" | "scroll";

export type GlobalNavigationVariant = "default" | "immersive" | "overlay";

export type GlobalNavigationHeaderProps = Readonly<{
  variant: GlobalNavigationVariant;
  scrolled: boolean;
  children: ReactNode;
}>;

export type GlobalNavigationCoreProps = Readonly<{
  utilityMenu: MenuItem[];
  primaryMenu: PrimaryMenu[];
  expandedMenu: ExpandedMenu;
  isSubscriber?: boolean;
  cartHref?: string;
  searchPath?: string;
  searchSuggestions?: string[];
  currentPath?: string;
  layout?: Layout;
  variant?: GlobalNavigationVariant;
  initialMobileMenuOpen?: boolean;
  initialSectionsMenuOpen?: boolean;
  showAuthLinks?: boolean;
  ctaLinks?: CtaLink[];
}>;

export type GlobalNavigationProps = GlobalNavigationCoreProps; // eslint-disable-line sonarjs/redundant-type-aliases -- public component props alias

export type GlobalNavigationDesktopShellCallbacks = Readonly<{
  onToggleSectionsMenu: () => void;
  onCloseSectionsMenu: () => void;
  onTogglePrimaryDropdown: (label: string) => void;
  onClosePrimaryDropdown: () => void;
}>;

export type GlobalNavigationDesktopShellState = Readonly<{
  showScrollBand: boolean;
  showAuthLinks: boolean;
  ctaLinks?: CtaLink[];
  utilityMenu: MenuItem[];
  primaryMenu: PrimaryMenu[];
  isSubscriber?: boolean;
  cartHref: string;
  currentPath?: string;
  sectionsMenuOpen: boolean;
  hasExpandedMenu: boolean;
  openPrimaryDropdownLabel: string | null;
}>;

export type GlobalNavigationDesktopShellProps =
  GlobalNavigationDesktopShellCallbacks & GlobalNavigationDesktopShellState;

export const isGlobalNavigationPrimaryDropdown = (
  item: PrimaryMenu,
): item is PrimaryMenuItem => "children" in item;
