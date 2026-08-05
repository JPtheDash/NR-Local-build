import { describe, expect, it } from "vitest";

import type { TopicHubPage } from "@/components/TopicHubPage/topic-hub-page-types";

import {
  mapTopicNewsletterPromo,
  mapTopicSideRailNewsletter,
} from "./map-topic-newsletters";

type NewsletterPackage = TopicHubPage["newsletterPackage"];

const pkg = (overrides: Record<string, unknown> = {}): NewsletterPackage =>
  ({
    title: "Stay Informed",
    link: "/newsletters",
    newsletters: [
      {
        title: "The Morning Jolt",
        badge: "Daily",
        newsletterId: "morning-jolt",
        description: "Jim Geraghty's morning newsletter.",
        image: {
          alt: "",
          image: {
            _type: "image",
            asset: {
              _type: "reference",
              _ref: "image-aaaabbbbccccddddeeeeffff00001111-800x600-jpg",
            },
          },
        },
      },
    ],
    ...overrides,
  }) as unknown as NewsletterPackage;

describe("mapTopicNewsletterPromo", () => {
  it("maps the configured newsletters and the view-all link", () => {
    const result = mapTopicNewsletterPromo(pkg());

    expect(result?.label).toBe("Stay Informed");
    expect(result?.viewAllHref).toBe("/newsletters");
    expect(result?.newsletters[0]?.id).toBe("morning-jolt");
    expect(result?.newsletters[0]?.title).toBe("The Morning Jolt");
  });

  it("returns null when no newsletter package is configured", () => {
    expect(mapTopicNewsletterPromo(null)).toBeNull();
  });

  it("returns null when the package has no title", () => {
    expect(mapTopicNewsletterPromo(pkg({ title: null }))).toBeNull();
  });

  it("returns null when every newsletter id is outside the closed set", () => {
    const unknownId = pkg({
      newsletters: [
        {
          title: "Mystery",
          badge: "Daily",
          newsletterId: "not-a-real-newsletter",
          image: {
            alt: "",
            image: {
              _type: "image",
              asset: {
                _type: "reference",
                _ref: "image-aaaabbbbccccddddeeeeffff00001111-800x600-jpg",
              },
            },
          },
        },
      ],
    });

    expect(mapTopicNewsletterPromo(unknownId)).toBeNull();
  });

  it("omits the view-all link when none is set", () => {
    expect(
      mapTopicNewsletterPromo(pkg({ link: null }))?.viewAllHref,
    ).toBeUndefined();
  });
});

describe("mapTopicSideRailNewsletter", () => {
  it("promotes the first configured newsletter", () => {
    const result = mapTopicSideRailNewsletter(pkg());

    expect(result?.title).toBe("The Morning Jolt");
    expect(result?.frequencyLabel).toBe("Daily");
    expect(result?.newsletterId).toBe("morning-jolt");
  });

  it("returns undefined when no newsletter package is configured", () => {
    expect(mapTopicSideRailNewsletter(null)).toBeUndefined();
  });

  it("drops an id outside the closed set so no sign-up is offered", () => {
    const unknownId = pkg({
      newsletters: [
        {
          title: "Mystery",
          badge: "Daily",
          newsletterId: "not-a-real-newsletter",
          image: {
            alt: "",
            image: {
              _type: "image",
              asset: {
                _type: "reference",
                _ref: "image-aaaabbbbccccddddeeeeffff00001111-800x600-jpg",
              },
            },
          },
        },
      ],
    });

    expect(mapTopicSideRailNewsletter(unknownId)?.newsletterId).toBeUndefined();
  });
});
