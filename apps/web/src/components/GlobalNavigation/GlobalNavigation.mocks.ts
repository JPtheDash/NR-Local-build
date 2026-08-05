import type {
  GlobalNavigationProps,
  MagazinePromo,
  MenuItem,
  NavArticleCard,
  PrimaryMenu,
  PrimaryMenuItem,
} from "@/components/GlobalNavigation/GlobalNavigation.types";

const politicsSectionHref = "/politics-government";

export const samplePoliticsPrimaryMenuItem: PrimaryMenuItem = {
  label: "Politics & Government",
  sectionHref: politicsSectionHref,
  children: [
    { label: "Domestic Policy", href: "/politics/domestic" },
    { label: "Election 2024", href: "/politics/election" },
    { label: "The Presidency", href: "/politics/presidency" },
  ],
};

export const samplePoliticsDropdownLinks: MenuItem[] = [
  {
    label: samplePoliticsPrimaryMenuItem.label,
    href: samplePoliticsPrimaryMenuItem.sectionHref,
  },
  ...samplePoliticsPrimaryMenuItem.children,
];

const mockLargeLinkImage = {
  asset: {
    _ref: "image-Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x3000-jpg",
    _type: "reference",
  },
} as const;

export const sampleFeaturedTopicsPrimaryMenuItem: PrimaryMenuItem = {
  label: "Features",
  sectionHref: "/features",
  children: [
    { label: "The Corner", href: "/corner" },
    { label: "Morning Jolt", href: "/morning-jolt" },
    { label: "The Week", href: "/the-week" },
    { label: "Capital Matters", href: "/capital-matters" },
    { label: "Bench Memos", href: "/bench-memos" },
    { label: "Books, Arts & Manners", href: "/books-arts-manners" },
  ],
};

export const sampleFeaturedDropdownLinks: MenuItem[] =
  sampleFeaturedTopicsPrimaryMenuItem.children;

export const samplePrimaryMenu: PrimaryMenu[] = [
  samplePoliticsPrimaryMenuItem,
  {
    label: "Society & Culture",
    sectionHref: "/society-culture",
    children: [
      { label: "Education", href: "/society/education" },
      { label: "Religion", href: "/society/religion" },
    ],
  },
  {
    label: "Foreign Affairs & National Security",
    sectionHref: "/foreign-affairs",
    children: [
      { label: "Middle East", href: "/foreign-affairs/middle-east" },
      { label: "China", href: "/foreign-affairs/china" },
    ],
  },
  {
    label: "Economy & Business",
    sectionHref: "/economy",
    children: [
      { label: "Free Markets", href: "/economy/free-markets" },
      { label: "Taxes", href: "/economy/taxes" },
    ],
  },
  {
    label: "Law & the Courts",
    sectionHref: "/law",
    children: [
      { label: "Supreme Court", href: "/law/supreme-court" },
      { label: "Constitutional Law", href: "/law/constitutional" },
    ],
  },
  {
    label: "Arts & Entertainment",
    sectionHref: "/arts",
    children: [
      { label: "Books", href: "/arts/books" },
      { label: "Film", href: "/arts/film" },
    ],
  },
  sampleFeaturedTopicsPrimaryMenuItem,
];

export const sampleFeaturedArticles: NavArticleCard[] = [
  {
    title: "Card Title Lorem Ipsum Dolor Sit Amet",
    href: "/corner/card-one",
    byline: "First Last Name",
    imageUrl: "/avatar.jpg",
    imageAlt: "Article thumbnail",
  },
  {
    title: "Card Title Lorem Ipsum Dolor Sit Amet",
    href: "/corner/card-two",
    byline: "First Last Name",
    imageUrl: "/avatar.jpg",
    imageAlt: "Article thumbnail",
  },
  {
    title: "Card Title Lorem Ipsum Dolor Sit Amet",
    href: "/corner/card-three",
    byline: "First Last Name",
    imageUrl: "/avatar.jpg",
    imageAlt: "Article thumbnail",
  },
];

export const sampleMagazinePromo: MagazinePromo = {
  title: "The Magazine",
  headline: "War of the Lawyers",
  description: "National imperatives playing out in the courts",
  issueLabel: "June 2026 Issue",
  href: "/magazine/current",
  coverImageUrl: "/avatar.jpg",
  coverImageAlt: "National Review magazine cover",
};

export const sampleExpandedMenu: GlobalNavigationProps["expandedMenu"] = {
  columns: [
    {
      slot1: {
        type: "topicsList",
        title: "Topics",
        links: [
          { label: "The Latest", href: "/latest" },
          {
            label: "Politics & Government",
            href: "/politics-government",
          },
          { label: "Society & Culture", href: "/society-culture" },
          { label: "Elections", href: "/elections" },
          {
            label: "Foreign Affairs & National Security",
            href: "/foreign-affairs",
          },
          { label: "Economy & Business", href: "/economy" },
          { label: "Law & the Courts", href: "/law" },
          { label: "Health & Science", href: "/health-science" },
          { label: "Arts & Entertainment", href: "/arts" },
          { label: "History & Ideas", href: "/history-ideas" },
          { label: "Media & Technology", href: "/media-technology" },
        ],
      },
    },
    {
      slot1: {
        type: "authorsList",
        title: "Our Voices",
        authors: [
          {
            firstName: "Luther",
            lastName: "Ray Abel",
            name: "Luther Ray Abel",
            href: "/authors/luther-ray-abel",
            imageUrl: "/avatar.jpg",
            imageAlt: "Luther Ray Abel",
          },
          {
            firstName: "Rich",
            lastName: "Lowry",
            name: "Rich Lowry",
            href: "/authors/rich-lowry",
            imageUrl: "/avatar.jpg",
            imageAlt: "Rich Lowry",
          },
          {
            firstName: "Kathryn",
            lastName: "Jean Lopez",
            name: "Kathryn Jean Lopez",
            href: "/authors/kathryn-jean-lopez",
            imageUrl: "/avatar.jpg",
            imageAlt: "Kathryn Jean Lopez",
          },
          {
            firstName: "Brian",
            lastName: "T. Allen",
            name: "Brian T. Allen",
            href: "/authors/brian-t-allen",
            imageUrl: "/avatar.jpg",
            imageAlt: "Brian T. Allen",
          },
          {
            firstName: "Abigail",
            lastName: "Anthony",
            name: "Abigail Anthony",
            href: "/authors/abigail-anthony",
            imageUrl: "/avatar.jpg",
            imageAlt: "Abigail Anthony",
          },
        ],
      },
      slot2: {
        type: "largeLinksList",
        title: "Features",
        links: [
          {
            label: "The Corner",
            href: "/corner",
            image: mockLargeLinkImage,
            imageAlt: "The Corner",
          },
          { label: "Morning Jolt", href: "/morning-jolt" },
          { label: "The Week", href: "/the-week" },
          { label: "Capital Matters", href: "/capital-matters" },
          { label: "Bench Memos", href: "/bench-memos" },
          {
            label: "Books, Arts & Manners",
            href: "/books-arts-manners",
          },
          { label: "Podcast & Videos", href: "/podcasts-videos" },
        ],
      },
    },
    {
      slot1: {
        type: "smallLinksList",
        title: "About Us",
        links: [
          { label: "Donate", href: "/donate" },
          { label: "About", href: "/about" },
          { label: "Contact", href: "/contact" },
          { label: "NR Institute", href: "/nr-institute" },
          { label: "Careers", href: "/careers" },
          { label: "FAQs", href: "/faqs" },
          { label: "Masthead", href: "/masthead" },
          { label: "Advertise With Us", href: "/advertise" },
        ],
      },
      slot2: {
        type: "smallLinksList",
        title: "Title TBD",
        links: [
          { label: "Magazine", href: "/magazine" },
          {
            label: "Magazine 70 Year Archive",
            href: "/magazine/archive",
          },
          { label: "Events", href: "/events" },
          { label: "Podcasts", href: "/podcasts" },
          { label: "Videos", href: "/videos" },
          { label: "Photos", href: "/photos" },
          { label: "Cartoons", href: "/cartoons" },
          { label: "Games", href: "/games" },
          { label: "Submissions", href: "/submissions" },
        ],
      },
    },
    {
      slot1: {
        type: "featured",
        title: "Featured",
        articles: sampleFeaturedArticles,
        magazinePromo: sampleMagazinePromo,
      },
    },
  ],
};

export const sampleGlobalNavigationFixtureData: GlobalNavigationProps = {
  utilityMenu: [
    { label: "Latest", href: "/latest" },
    { label: "Newsletters", href: "/newsletters" },
    { label: "The Corner", href: "/corner" },
  ],
  ctaLinks: [
    {
      label: "Donate",
      href: "/donate",
      size: "sm",
      variant: "tertiary",
      role: "donate",
    },
    {
      label: "Subscribe",
      href: "/subscribe",
      size: "sm",
      variant: "primary",
      role: "subscribe",
    },
  ],
  primaryMenu: samplePrimaryMenu,
  expandedMenu: sampleExpandedMenu,
  searchSuggestions: [
    "Politics",
    "Election",
    "Supreme Court",
    "Culture",
    "Foreign policy",
    "Economy",
  ],
};

export const sampleGlobalNavigationFixture = sampleGlobalNavigationFixtureData;
