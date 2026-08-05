import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { TagStoriesPackage } from "@/components/TagStoriesPackage/TagStoriesPackage";
import type { ContentHit } from "@/lib/content-search/types";
import { createFixtureSearchClient } from "@/lib/test/fixture-search-client";
import { render, screen, waitFor, within } from "@/lib/test/test-utils";

const hit = (id: string, title: string): ContentHit => ({
  objectID: id,
  title,
  slug: id,
  href: `/news/${id}`,
  authors: [{ _id: "p1", name: "Charles C. W. Cooke" }],
});

const fixtureHits = [
  hit("a1", "Transatlantic Tensions"),
  hit("a2", "The Indomitable Trump"),
  hit("a3", "The Assassination Doomscroll"),
  hit("a4", "A Safe Space for Extremism"),
  hit("a5", "Setting the Narrative"),
  hit("a6", "The Long Campaign"),
];

const newsletter = {
  title: "Politics & Policy",
  frequencyLabel: "Weekly",
  description: "National Review's popular digest of current events.",
  image: { src: "/newsletter-cover.jpg" },
  newsletterId: "weekly",
};

const renderPackage = (
  overrides: Partial<Parameters<typeof TagStoriesPackage>[0]> = {},
) =>
  render(
    <TagStoriesPackage
      createSearchClient={() => createFixtureSearchClient(fixtureHits)}
      heading="Stories"
      newsletter={newsletter}
      slug="donald-trump"
      {...overrides}
    />,
  );

afterEach(() => {
  vi.restoreAllMocks();
});

describe("TagStoriesPackage", () => {
  it("renders the heading, the tag's stories, and the side rail", async () => {
    renderPackage();

    expect(
      screen.getByRole("heading", { name: "Stories" }),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole("link", { name: /Transatlantic Tensions/u }),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Politics & Policy").length).toBeGreaterThan(0);
  });

  it("offers the Newest/Oldest sort control", async () => {
    renderPackage();

    const sort = await screen.findByRole("combobox", { name: "Sort by" });
    await userEvent.setup().click(sort);

    expect(screen.getByRole("option", { name: "Newest" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Oldest" })).toBeInTheDocument();
  });

  it("places the newsletter after the second story and the ad after the fourth", async () => {
    renderPackage();

    await screen.findByRole("link", { name: /Transatlantic Tensions/u });

    const items = screen.getAllByRole("listitem");
    const storiesBefore = (testId: string) => {
      const index = items.findIndex((item) =>
        within(item).queryByTestId(testId),
      );
      return items
        .slice(0, index)
        .filter((item) => within(item).queryByRole("link")).length;
    };

    expect(storiesBefore("newsletter-card")).toBe(2);
    expect(storiesBefore("ad-placeholder")).toBe(4);
  });

  it("subscribes with the newsletter's Newsletter ID", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(Response.json({ subscribed: true }));
    const user = userEvent.setup();
    renderPackage();

    const rail = await screen.findByRole("complementary");
    await user.type(
      within(rail).getByPlaceholderText("you@example.com"),
      "reader@example.com",
    );
    await user.click(within(rail).getByRole("button", { name: "Subscribe" }));

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledWith(
        "/api/newsletter-subscriptions",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({
            email: "reader@example.com",
            newsletterId: "weekly",
          }),
        }),
      );
    });
  });

  it("omits the subscribe form when the newsletter has no known id", async () => {
    renderPackage({
      newsletter: {
        title: newsletter.title,
        frequencyLabel: newsletter.frequencyLabel,
        description: newsletter.description,
        image: newsletter.image,
      },
    });

    const rail = await screen.findByRole("complementary");
    expect(
      within(rail).queryByRole("button", { name: "Subscribe" }),
    ).not.toBeInTheDocument();
  });

  it("still renders the listing and the ad when there is no newsletter", async () => {
    renderPackage({ newsletter: undefined });

    expect(
      await screen.findByRole("link", { name: /Transatlantic Tensions/u }),
    ).toBeInTheDocument();
    expect(screen.queryByTestId("newsletter-card")).not.toBeInTheDocument();
    expect(screen.getAllByTestId("ad-placeholder").length).toBeGreaterThan(0);
  });
});
