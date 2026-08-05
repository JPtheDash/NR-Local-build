import type { FooterContent } from "@/components/Footer/Footer.types";

export const sampleFooterContent: FooterContent = {
  columns: [
    {
      key: "c1",
      heading: "Topics",
      alwaysExpanded: false,
      links: [
        { key: "t1", label: "The Latest", href: "/latest" },
        {
          key: "t2",
          label: "Politics & Government",
          href: "/topics/politics-policy",
        },
        { key: "t3", label: "Society & Culture", href: "/topics/culture" },
        { key: "t4", label: "Elections", href: "/topics/elections" },
        {
          key: "t5",
          label: "Economy & Business",
          href: "/topics/economy-business",
        },
      ],
    },
    {
      key: "c2",
      heading: "Podcasts & Videos",
      alwaysExpanded: false,
      links: [
        { key: "p1", label: "The Editors", href: "/podcasts/the-editors" },
        {
          key: "p2",
          label: "The McCarthy Report",
          href: "/podcasts/the-mccarthy-report",
        },
        {
          key: "p3",
          label: "Capital Record",
          href: "/podcasts/capital-record",
        },
      ],
    },
    {
      key: "c3",
      heading: "About Us",
      alwaysExpanded: false,
      links: [
        { key: "a1", label: "About", href: "/about" },
        { key: "a2", label: "Contact", href: "/contact" },
        { key: "a3", label: "NR Institute", href: "/nri" },
      ],
    },
    {
      key: "c4",
      heading: "Subscribe NR",
      alwaysExpanded: true,
      links: [
        { key: "b1", label: "Print Magazine", href: "/subscribe/print" },
        {
          key: "b2",
          label: "Digital Subscription",
          href: "/subscribe/digital",
        },
        { key: "b3", label: "Gift a Subscription", href: "/subscribe/gift" },
      ],
      cta: {
        label: "Subscribe for $2 a week",
        href: "/subscribe",
        size: "lg",
      },
    },
  ],
  newsletterHeading: "Sign up to our emails",
  newsletterCta: {
    label: "Sign up for our newsletters",
    href: "/newsletters",
    size: "lg",
  },
  socialHeading: "Follow us",
  socialLinks: [
    {
      key: "so1",
      platform: "facebook",
      href: "https://www.facebook.com/NationalReview",
    },
    { key: "so2", platform: "x", href: "https://x.com/NRO" },
    {
      key: "so3",
      platform: "youtube",
      href: "https://www.youtube.com/@NationalReview",
    },
    {
      key: "so4",
      platform: "threads",
      href: "https://www.threads.net/@nationalreview",
    },
    {
      key: "so5",
      platform: "tiktok",
      href: "https://www.tiktok.com/@nationalreview",
    },
    {
      key: "so6",
      platform: "reddit",
      href: "https://www.reddit.com/user/nationalreview",
    },
    {
      key: "so7",
      platform: "rumble",
      href: "https://rumble.com/c/NationalReview",
    },
  ],
  supportHeading: "Support the National Review",
  supportCta: { label: "Support Us", href: "/donate", size: "lg" },
  legalLinks: [
    { key: "l1", label: "Privacy Policy", href: "/privacy-policy" },
    { key: "l2", label: "Privacy Preferences", href: "/privacy-preferences" },
    { key: "l3", label: "Terms of Service", href: "/terms-of-service" },
    { key: "l4", label: "Terms of Sale", href: "/terms-of-sale" },
    { key: "l5", label: "Submissions", href: "/submissions" },
  ],
  nriLegalLanguage: [
    {
      _type: "block",
      _key: "nri1",
      style: "normal",
      markDefs: [],
      children: [
        {
          _type: "span",
          _key: "nri1s",
          marks: [],
          text: "National Review Institute is a non-profit, 501(c)(3), journalistic think tank that preserves and promotes William F. Buckley Jr.’s legacy, supports the National Review mission, and advances the principles of a free society through educational and outreach programs. All contributions to it are deductible for income, gift, and estate tax purposes. EIN# 13-3649537",
        },
      ],
    },
  ],
};

export const minimalFooterContent: FooterContent = {
  columns: [],
  socialLinks: [],
  legalLinks: [{ key: "l1", label: "Privacy Policy", href: "/privacy-policy" }],
};
