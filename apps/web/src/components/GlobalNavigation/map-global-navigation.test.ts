/** @vitest-environment node */

import type { GLOBAL_SETTINGS_QUERY_RESULT } from "@nr/sanity/types";
import { describe, expect, it } from "vitest";

import { mapSanityGlobalNavigationToProps } from "@/components/GlobalNavigation/map-global-navigation";

type SanityNavLinkFixture = NonNullable<
  NonNullable<
    NonNullable<GLOBAL_SETTINGS_QUERY_RESULT>["globalnavigation"]
  >["topLinks"]
>[number];

type SanityNavColumnFixture = NonNullable<
  NonNullable<
    NonNullable<
      NonNullable<GLOBAL_SETTINGS_QUERY_RESULT>["globalnavigation"]
    >["expandedMenu"]
  >["columns"]
>[number];

type SanityExpandedMenuSlotFixture = NonNullable<
  SanityNavColumnFixture["slot1"]
>;

function sanityNavLink({
  label,
  href,
  openInNewTab = false,
}: {
  label: string | null;
  href: string | null;
  openInNewTab?: boolean | null;
}): SanityNavLinkFixture {
  return { label, href, openInNewTab };
}

function emptyExpandedMenuSlotFields(): Omit<
  SanityExpandedMenuSlotFixture,
  "slotType" | "label"
> {
  return {
    topics: null,
    authors: null,
    largeLinks: null,
    textLinks: null,
    image: null,
    articles: null,
    magazineIssue: null,
  };
}

type SanityL1TopicFixture = NonNullable<
  NonNullable<
    NonNullable<GLOBAL_SETTINGS_QUERY_RESULT>["globalnavigation"]
  >["collapsedCategories"]
>[number];

function sanityL1Topic({
  title,
  slug,
  l2Topics = [],
}: {
  title: string | null;
  slug: string | null;
  l2Topics?: readonly {
    title: string | null;
    slug: string | null;
  }[];
}): SanityL1TopicFixture {
  return {
    title,
    slug,
    l2Topics: l2Topics.map((topic) => ({
      title: topic.title,
      slug: topic.slug,
    })),
  };
}

type SanityGlobalNavigationFixture = NonNullable<
  NonNullable<GLOBAL_SETTINGS_QUERY_RESULT>["globalnavigation"]
>;

function globalNavigationFixture(
  fields: Omit<SanityGlobalNavigationFixture, "promoLinks"> & {
    promoLinks?: SanityGlobalNavigationFixture["promoLinks"];
  },
): SanityGlobalNavigationFixture {
  return {
    promoLinks: null,
    ...fields,
  };
}

function globalSettingsFixture(
  globalnavigation: SanityGlobalNavigationFixture,
): NonNullable<GLOBAL_SETTINGS_QUERY_RESULT> {
  return {
    globalnavigation,
    footer: null,
    recommendationsFlag: null,
    pdfArticleBundleRecommendations: null,
    articlePageStandardAndFastRecommendations: null,
    userFeedSearchFlag: null,
    slowArticleYouMayAlsoLike: null,
    checkoutCountrySettings: null,
  };
}

const sampleSanityNavigation = globalSettingsFixture(
  globalNavigationFixture({
    topLinks: [
      sanityNavLink({ label: "Latest", href: "/latest" }),
      sanityNavLink({ label: "Newsletters", href: "/newsletters" }),
    ],
    collapsedCategories: [
      sanityL1Topic({
        title: "Politics & Government",
        slug: "politics-policy",
        l2Topics: [
          { title: "White House", slug: "white-house" },
          { title: "Congress", slug: "congress" },
          { title: "State & Local", slug: "state-local" },
        ],
      }),
    ],
    expandedMenu: {
      columns: [
        {
          slot1: {
            slotType: "topicsList",
            label: "Topics",
            ...emptyExpandedMenuSlotFields(),
            topics: [
              {
                title: "The Latest",
                slug: "the-latest",
                parentSlug: null,
              },
            ],
          },
          slot2: null,
        },
        {
          slot1: {
            slotType: "authorsList",
            label: "Our Voices",
            ...emptyExpandedMenuSlotFields(),
            authors: [
              {
                _id: "author-1",
                firstName: "Rich",
                middleName: null,
                lastName: "Lowry",
                displayNameByline: "Rich Lowry",
                slug: { _type: "slug", current: "rich-lowry" },
                headshot: null,
              },
            ],
          },
          slot2: {
            slotType: "smallLinksList",
            label: "About Us",
            ...emptyExpandedMenuSlotFields(),
            textLinks: [sanityNavLink({ label: "About", href: "/about" })],
          },
        },
      ],
    },
    promoLinks: [
      {
        label: "Donate",
        href: "/donate",
        role: "donate",
        buttonVariant: "tertiary",
        buttonSize: "sm",
      },
      {
        label: "Subscribe",
        href: "/subscribe",
        role: "subscribe",
        buttonVariant: "primary",
        buttonSize: "sm",
      },
    ],
  }),
);

describe("mapSanityGlobalNavigationToProps", () => {
  it("maps utility links from topLinks", () => {
    const props = mapSanityGlobalNavigationToProps(sampleSanityNavigation);

    expect(props.utilityMenu).toEqual([
      { label: "Latest", href: "/latest", openInNewTab: false },
      { label: "Newsletters", href: "/newsletters", openInNewTab: false },
    ]);
  });

  it("maps promo links from CMS", () => {
    const props = mapSanityGlobalNavigationToProps(sampleSanityNavigation);

    expect(props.ctaLinks).toEqual([
      {
        label: "Donate",
        href: "/donate",
        role: "donate",
        variant: "tertiary",
        size: "sm",
      },
      {
        label: "Subscribe",
        href: "/subscribe",
        role: "subscribe",
        variant: "primary",
        size: "sm",
      },
    ]);
  });

  it("maps collapsedCategories to a primary menu dropdown from L1 and L2 topics", () => {
    const props = mapSanityGlobalNavigationToProps(sampleSanityNavigation);

    expect(props.primaryMenu).toEqual([
      {
        label: "Politics & Government",
        sectionHref: "/topics/politics-policy",
        children: [
          { label: "White House", href: "/topics/white-house" },
          { label: "Congress", href: "/topics/congress" },
          {
            label: "State & Local",
            href: "/topics/state-local",
          },
        ],
      },
    ]);
  });

  it("maps an L1 topic without L2 children", () => {
    const props = mapSanityGlobalNavigationToProps(
      globalSettingsFixture(
        globalNavigationFixture({
          topLinks: [],
          collapsedCategories: [
            sanityL1Topic({
              title: "World",
              slug: "world",
            }),
          ],
          expandedMenu: null,
        }),
      ),
    );

    expect(props.primaryMenu).toEqual([
      {
        label: "World",
        sectionHref: "/topics/world",
        children: [],
      },
    ]);
  });

  it("skips collapsed categories missing title or slug", () => {
    const props = mapSanityGlobalNavigationToProps(
      globalSettingsFixture(
        globalNavigationFixture({
          topLinks: [],
          collapsedCategories: [
            sanityL1Topic({ title: null, slug: "world" }),
            sanityL1Topic({
              title: "World",
              slug: "world",
              l2Topics: [{ title: "Europe", slug: null }],
            }),
          ],
          expandedMenu: null,
        }),
      ),
    );

    expect(props.primaryMenu).toEqual([
      {
        label: "World",
        sectionHref: "/topics/world",
        children: [],
      },
    ]);
  });

  it("maps expanded menu columns with primary and secondary slots", () => {
    const props = mapSanityGlobalNavigationToProps(sampleSanityNavigation);

    expect(props.expandedMenu.columns).toHaveLength(2);
    expect(props.expandedMenu.columns[0]?.slot1).toEqual({
      type: "topicsList",
      title: "Topics",
      links: [{ label: "The Latest", href: "/topics/the-latest" }],
    });
    expect(props.expandedMenu.columns[1]?.slot1).toMatchObject({
      type: "authorsList",
      title: "Our Voices",
      authors: [
        {
          firstName: "Rich",
          lastName: "Lowry",
          name: "Rich Lowry",
          href: "/authors/rich-lowry",
          imageAlt: "Rich Lowry",
        },
      ],
    });
    expect(props.expandedMenu.columns[1]?.slot2).toMatchObject({
      type: "smallLinksList",
      title: "About Us",
      links: [{ label: "About", href: "/about", openInNewTab: false }],
    });
  });

  it("returns empty menus when CMS data is null", () => {
    const props = mapSanityGlobalNavigationToProps(null);

    expect(props.utilityMenu).toEqual([]);
    expect(props.primaryMenu).toEqual([]);
    expect(props.expandedMenu).toEqual({ columns: [] });
    expect(props.ctaLinks).toEqual([]);
  });

  it("omits links without href or label", () => {
    const props = mapSanityGlobalNavigationToProps(
      globalSettingsFixture(
        globalNavigationFixture({
          topLinks: [
            sanityNavLink({ label: "Valid", href: "/valid" }),
            sanityNavLink({ label: "", href: "/invalid" }),
            sanityNavLink({ label: "Missing href", href: null }),
          ],
          collapsedCategories: null,
          expandedMenu: null,
        }),
      ),
    );

    expect(props.utilityMenu).toEqual([
      { label: "Valid", href: "/valid", openInNewTab: false },
    ]);
  });

  it("maps authors using firstName and lastName when both are provided", () => {
    const props = mapSanityGlobalNavigationToProps(
      globalSettingsFixture(
        globalNavigationFixture({
          topLinks: [],
          collapsedCategories: null,
          expandedMenu: {
            columns: [
              {
                slot1: {
                  slotType: "authorsList",
                  label: "Our Voices",
                  ...emptyExpandedMenuSlotFields(),
                  authors: [
                    {
                      _id: "author-1",
                      firstName: "Luther",
                      middleName: null,
                      lastName: "Abel",
                      displayNameByline: "Luther Ray Abel",
                      slug: { _type: "slug", current: "luther-abel" },
                      headshot: null,
                    },
                  ],
                },
                slot2: null,
              },
            ],
          },
        }),
      ),
    );

    expect(props.expandedMenu.columns[0]?.slot1).toMatchObject({
      type: "authorsList",
      authors: [
        {
          firstName: "Luther",
          lastName: "Abel",
          name: "Luther Ray Abel",
          href: "/authors/luther-abel",
        },
      ],
    });
  });

  it("maps authors using displayNameByline without splitting into first and last name", () => {
    const props = mapSanityGlobalNavigationToProps(
      globalSettingsFixture(
        globalNavigationFixture({
          topLinks: [],
          collapsedCategories: null,
          expandedMenu: {
            columns: [
              {
                slot1: {
                  slotType: "authorsList",
                  label: "Our Voices",
                  ...emptyExpandedMenuSlotFields(),
                  authors: [
                    {
                      _id: "author-2",
                      firstName: null,
                      middleName: null,
                      lastName: null,
                      displayNameByline: "K.D. Williamson",
                      slug: { _type: "slug", current: "kd-williamson" },
                      headshot: null,
                    },
                  ],
                },
                slot2: null,
              },
            ],
          },
        }),
      ),
    );

    expect(props.expandedMenu.columns[0]?.slot1).toMatchObject({
      type: "authorsList",
      authors: [
        {
          firstName: "",
          lastName: "",
          name: "K.D. Williamson",
          href: "/authors/kd-williamson",
          imageAlt: "K.D. Williamson",
        },
      ],
    });
  });

  it("maps authors using firstName, middleName, and lastName when no displayNameByline is provided", () => {
    const props = mapSanityGlobalNavigationToProps(
      globalSettingsFixture(
        globalNavigationFixture({
          topLinks: [],
          collapsedCategories: null,
          expandedMenu: {
            columns: [
              {
                slot1: {
                  slotType: "authorsList",
                  label: "Our Voices",
                  ...emptyExpandedMenuSlotFields(),
                  authors: [
                    {
                      _id: "author-3",
                      firstName: "Kevin",
                      middleName: "D.",
                      lastName: "Williamson",
                      displayNameByline: null,
                      slug: { _type: "slug", current: "kevin-williamson" },
                      headshot: null,
                    },
                  ],
                },
                slot2: null,
              },
            ],
          },
        }),
      ),
    );

    expect(props.expandedMenu.columns[0]?.slot1).toMatchObject({
      type: "authorsList",
      authors: [
        {
          firstName: "Kevin",
          lastName: "Williamson",
          name: "Kevin D. Williamson",
          href: "/authors/kevin-williamson",
          imageAlt: "Kevin D. Williamson",
        },
      ],
    });
  });
});
