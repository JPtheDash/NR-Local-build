import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ArticleListCard } from "@/components/ArticleListCard/ArticleListCard";
import { FollowsProvider } from "@/components/FollowsProvider/FollowsProvider";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";
import type { FollowState } from "@/lib/follows/types";
import { fulfilledFollowState } from "@/lib/test/follow-state";
import { render, screen, within } from "@/lib/test/test-utils";

const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();

type CardProps = Partial<Parameters<typeof ArticleListCard>[0]>;

function renderCard(
  state: FollowState = EMPTY_FOLLOW_STATE,
  props: CardProps = {},
) {
  render(
    <FollowsProvider statePromise={fulfilledFollowState(state)}>
      <ArticleListCard
        articleId="article-1"
        title="An Enemy of the American Creed"
        href="/article/american-creed"
        eyebrow="NR Plus"
        dek="A dek about the American creed."
        authors={[
          {
            _id: "person-1",
            name: "Charles C. W. Cooke",
            href: "/author/charles-c-w-cooke",
          },
        ]}
        publishedAt={twoHoursAgo}
        {...props}
      />
    </FollowsProvider>,
  );
}

describe("ArticleListCard", () => {
  it("links the title to the article", () => {
    renderCard();
    const link = screen.getByRole("link", {
      name: "An Enemy of the American Creed",
    });
    expect(link).toHaveAttribute("href", "/article/american-creed");
  });

  it("renders eyebrow, dek, byline, and relative timestamp", () => {
    renderCard();
    expect(screen.getByText("NR Plus")).toBeInTheDocument();
    expect(
      within(screen.getByTestId("article-list-card-dek-mobile")).getByText(
        "A dek about the American creed.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole("link", { name: "Charles C. W. Cooke" }).length,
    ).toBeGreaterThan(0);
    expect(screen.getAllByText("2 hours ago").length).toBeGreaterThan(0);
  });

  it("keeps responsive visibility on dek wrappers so line-clamp does not strip hidden", () => {
    renderCard();

    const desktopDek = within(
      screen.getByTestId("article-list-card-dek-desktop"),
    ).getByText("A dek about the American creed.");
    const mobileDek = within(
      screen.getByTestId("article-list-card-dek-mobile"),
    ).getByText("A dek about the American creed.");

    expect(desktopDek.className).not.toMatch(/\bhidden\b/);
    expect(mobileDek.className).not.toMatch(/\bhidden\b/);
    expect(screen.getByTestId("article-list-card-dek-desktop")).toHaveClass(
      "hidden",
      "md:block",
    );
    expect(screen.getByTestId("article-list-card-dek-mobile")).toHaveClass(
      "md:hidden",
    );
  });

  it("offers a save action when the article is not saved", async () => {
    renderCard();
    const saveButtons = await screen.findAllByRole("button", {
      name: "Save An Enemy of the American Creed",
    });
    expect(saveButtons[0]).toHaveAttribute("aria-pressed", "false");
  });

  it("offers an unsave action when the article is already saved", async () => {
    renderCard({ ...EMPTY_FOLLOW_STATE, articles: ["article-1"] });
    const unsaveButtons = await screen.findAllByRole("button", {
      name: "Remove An Enemy of the American Creed from saved articles",
    });
    expect(unsaveButtons[0]).toHaveAttribute("aria-pressed", "true");
  });

  it("renders a custom actions slot instead of the default actions", () => {
    renderCard(EMPTY_FOLLOW_STATE, {
      actionsSlot: <button type="button">Custom action</button>,
    });
    expect(
      screen.getAllByRole("button", { name: "Custom action" }).length,
    ).toBeGreaterThan(0);
    expect(
      screen.queryByRole("button", {
        name: "Save An Enemy of the American Creed",
      }),
    ).not.toBeInTheDocument();
  });

  it("renders the title as a heading", () => {
    renderCard(EMPTY_FOLLOW_STATE);
    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "An Enemy of the American Creed",
      }),
    ).toBeInTheDocument();
  });

  it("does not offer an expand toggle for the default variant", () => {
    renderCard();
    expect(
      screen.queryByRole("button", { name: "Expand" }),
    ).not.toBeInTheDocument();
  });

  it("calls onNavigate when the title link is clicked", async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    renderCard(EMPTY_FOLLOW_STATE, { onNavigate });

    await user.click(
      screen.getByRole("link", { name: "An Enemy of the American Creed" }),
    );

    expect(onNavigate).toHaveBeenCalledOnce();
  });

  it("reveals the longer expanded body when the expandable card is expanded", async () => {
    const user = userEvent.setup();
    renderCard(EMPTY_FOLLOW_STATE, {
      expandedDek: "The longer revealed body text.",
    });

    const expandButtons = screen.getAllByRole("button", { name: "Expand" });
    expect(expandButtons[0]).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByText("The longer revealed body text."),
    ).not.toBeInTheDocument();

    await user.click(expandButtons[0]);

    const collapseButtons = screen.getAllByRole("button", {
      name: "View Less",
    });
    expect(collapseButtons[0]).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getAllByText("The longer revealed body text.").length,
    ).toBeGreaterThan(0);
  });
});
