import type { GLOBAL_SETTINGS_QUERY_RESULT } from "@nr/sanity/types";
import { describe, expect, it } from "vitest";

import { mapSanityFooterToProps } from "@/components/Footer/map-footer";

type SanityFooter = NonNullable<
  NonNullable<GLOBAL_SETTINGS_QUERY_RESULT>["footer"]
>;

const emptyFooter: SanityFooter = {
  columns: null,
  newsletterHeading: null,
  newsletterCta: null,
  socialHeading: null,
  socialLinks: null,
  supportHeading: null,
  supportCta: null,
  legalLinks: null,
  legalLanguage: null,
  nriLegalLanguage: null,
};

function globalSettings(
  footer: SanityFooter | null,
): NonNullable<GLOBAL_SETTINGS_QUERY_RESULT> {
  return {
    globalnavigation: null,
    footer,
    recommendationsFlag: null,
    pdfArticleBundleRecommendations: null,
    articlePageStandardAndFastRecommendations: null,
    userFeedSearchFlag: null,
    slowArticleYouMayAlsoLike: null,
    checkoutCountrySettings: null,
  };
}

describe("mapSanityFooterToProps", () => {
  it("returns null when global settings are missing", () => {
    expect(mapSanityFooterToProps(null)).toBeNull();
  });

  it("returns null when the footer field is not configured", () => {
    expect(mapSanityFooterToProps(globalSettings(null))).toBeNull();
  });

  it("returns null when the footer is configured but empty", () => {
    expect(mapSanityFooterToProps(globalSettings(emptyFooter))).toBeNull();
  });

  it("maps a fully configured footer", () => {
    const result = mapSanityFooterToProps(
      globalSettings({
        ...emptyFooter,
        columns: [
          {
            _key: "c1",
            heading: "Topics",
            alwaysExpanded: null,
            links: [
              {
                _key: "t1",
                _type: "navTextLink",
                label: "The Latest",
                href: "/latest",
                openInNewTab: null,
                image: null,
              },
            ],
            cta: null,
          },
        ],
        newsletterHeading: "Sign up to our emails",
        newsletterCta: {
          label: "Sign up for our newsletters",
          href: "/newsletters",
          role: "link",
          buttonVariant: "primary",
          buttonSize: "lg",
        },
        socialHeading: "Follow us",
        socialLinks: [
          { _key: "s1", platform: "youtube", href: "https://youtube.com/nr" },
        ],
        supportHeading: "Support the National Review",
        supportCta: {
          label: "Support Us",
          href: "/donate",
          role: "donate",
          buttonVariant: "primary",
          buttonSize: "lg",
        },
        legalLinks: [
          {
            _key: "l1",
            label: "Privacy Policy",
            href: "/privacy-policy",
            openInNewTab: null,
          },
        ],
      }),
    );

    expect(result).toEqual({
      columns: [
        {
          key: "c1",
          heading: "Topics",
          alwaysExpanded: false,
          links: [
            {
              key: "t1",
              label: "The Latest",
              href: "/latest",
              openInNewTab: undefined,
              image: undefined,
            },
          ],
          cta: undefined,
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
        { key: "s1", platform: "youtube", href: "https://youtube.com/nr" },
      ],
      supportHeading: "Support the National Review",
      supportCta: { label: "Support Us", href: "/donate", size: "lg" },
      legalLinks: [
        {
          key: "l1",
          label: "Privacy Policy",
          href: "/privacy-policy",
          openInNewTab: undefined,
        },
      ],
      legalLanguage: undefined,
      nriLegalLanguage: undefined,
    });
  });

  it("drops a column with no links and no cta", () => {
    const result = mapSanityFooterToProps(
      globalSettings({
        ...emptyFooter,
        columns: [
          {
            _key: "c1",
            heading: "Empty",
            alwaysExpanded: null,
            links: [],
            cta: null,
          },
        ],
        legalLinks: [
          {
            _key: "l1",
            label: "Privacy Policy",
            href: "/privacy-policy",
            openInNewTab: null,
          },
        ],
      }),
    );

    expect(result?.columns).toEqual([]);
  });

  it("drops links and social links that are missing a label, href, or platform", () => {
    const result = mapSanityFooterToProps(
      globalSettings({
        ...emptyFooter,
        columns: [
          {
            _key: "c1",
            heading: "Topics",
            alwaysExpanded: true,
            links: [
              {
                _key: "t1",
                _type: "navTextLink",
                label: "  ",
                href: "/latest",
                openInNewTab: null,
                image: null,
              },
              {
                _key: "t2",
                _type: "navTextLink",
                label: "Kept",
                href: "/kept",
                openInNewTab: true,
                image: null,
              },
            ],
            cta: null,
          },
        ],
        socialLinks: [
          { _key: "s1", platform: null, href: "https://example.com" },
          { _key: "s2", platform: "x", href: null },
          { _key: "s3", platform: "x", href: "https://x.com/nro" },
        ],
      }),
    );

    expect(result?.columns[0]?.links).toEqual([
      {
        key: "t2",
        label: "Kept",
        href: "/kept",
        openInNewTab: true,
        image: undefined,
      },
    ]);
    expect(result?.columns[0]?.alwaysExpanded).toBe(true);
    expect(result?.socialLinks).toEqual([
      { key: "s3", platform: "x", href: "https://x.com/nro" },
    ]);
  });

  it("keeps the image on an image link and ignores an empty legal language body", () => {
    const image = {
      _type: "image" as const,
      asset: { _type: "reference" as const, _ref: "image-abc-100x20-svg" },
    };

    const result = mapSanityFooterToProps(
      globalSettings({
        ...emptyFooter,
        columns: [
          {
            _key: "c1",
            heading: "Series",
            alwaysExpanded: null,
            links: [
              {
                _key: "s1",
                _type: "navImageLink",
                label: "The Corner",
                href: "/the-corner",
                openInNewTab: null,
                image,
              },
            ],
            cta: null,
          },
        ],
        legalLanguage: { _id: "empty", title: "Empty", body: [] },
      }),
    );

    expect(result?.columns[0]?.links[0]?.image).toEqual(image);
    expect(result?.legalLanguage).toBeUndefined();
  });
});
