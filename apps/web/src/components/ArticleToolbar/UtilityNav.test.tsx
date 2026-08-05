import { render, screen, waitFor } from "@/lib/test/test-utils";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FollowsProvider } from "@/components/FollowsProvider/FollowsProvider";
import { UtilityNav } from "@/components/ArticleToolbar/UtilityNav";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";
import { clerkMockState } from "@/lib/test/clerk-mock";
import { fulfilledFollowState } from "@/lib/test/follow-state";

const articleId = "article-123";
const title = "A Great Article";
const url = "https://www.nationalreview.com/article";

type NavProps = Partial<Parameters<typeof UtilityNav>[0]>;

function renderNav(props: NavProps = {}) {
  render(
    <FollowsProvider statePromise={fulfilledFollowState(EMPTY_FOLLOW_STATE)}>
      <UtilityNav
        articleId={articleId}
        title={title}
        url={url}
        pdfDownloadUrl={null}
        pdfDownloadFileName={null}
        {...props}
      />
    </FollowsProvider>,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  window.vfQ = undefined;
});

describe("UtilityNav", () => {
  it("renders the bookmark toggle, share button, and comments link by default", async () => {
    renderNav();

    expect(
      await screen.findByRole("button", { name: "Save A Great Article" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Share this story" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /comments/i })).toHaveAttribute(
      "href",
      "#comments-section",
    );
  });

  it("asks Viafoura to load its widget bundle so the count resolves without interaction", () => {
    renderNav();

    expect(window.vfQ).toContainEqual({ highPriority: true });
  });

  it("does not render the share button when url is null", () => {
    renderNav({ url: null });

    expect(
      screen.queryByRole("button", { name: "Share this story" }),
    ).not.toBeInTheDocument();
  });

  it("does not render gift, pdf, read in app, or upgrade to listen when no href is provided", () => {
    renderNav();

    expect(
      screen.queryByRole("button", { name: "Gift" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "PDF" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Read in App" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Upgrade to Listen" }),
    ).not.toBeInTheDocument();
  });

  it("renders gift, pdf, read in app, and upgrade to listen when hrefs are provided", () => {
    renderNav({
      articlePath: "/politics/a-great-article",
      pdfDownloadUrl: "/article.pdf",
      readInAppHref: "app://article",
      upgradeToListenHref: "/listen",
    });

    expect(screen.getByRole("button", { name: "Gift" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "PDF" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Read in App" })).toHaveAttribute(
      "href",
      "app://article",
    );
    expect(
      screen.getByRole("link", { name: "Upgrade to Listen" }),
    ).toHaveAttribute("href", "/listen");
  });

  it("opens the gift dialog and sends a gift on submit", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve(
          Response.json({
            id: 1,
            recipientEmail: "friend@example.com",
            articleUrl: "https://www.nationalreview.com/gift/abc",
            remaining: 4,
          }),
        ),
      ),
    );
    const user = userEvent.setup();
    renderNav({ articlePath: "/politics/a-great-article" });

    await user.click(screen.getByRole("button", { name: "Gift" }));
    await user.type(
      screen.getByLabelText("Recipient's email"),
      "friend@example.com",
    );
    await user.click(screen.getByRole("button", { name: "Send gift" }));

    expect(await screen.findByText("Gift sent")).toBeInTheDocument();
  });

  it("toggles the bookmark button between saved and unsaved states", async () => {
    clerkMockState.isSignedIn = true;
    // The follows POST acknowledges with the article saved.
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve(
          Response.json({ ...EMPTY_FOLLOW_STATE, articles: [articleId] }),
        ),
      ),
    );
    const user = userEvent.setup();
    render(
      <FollowsProvider statePromise={fulfilledFollowState(EMPTY_FOLLOW_STATE)}>
        <UtilityNav
          articleId={articleId}
          title={title}
          url={url}
          pdfDownloadUrl={null}
          pdfDownloadFileName={null}
        />
      </FollowsProvider>,
    );

    const toggle = await screen.findByRole("button", {
      name: "Save A Great Article",
    });
    expect(toggle).toHaveAttribute("aria-pressed", "false");

    await user.click(toggle);

    const savedToggle = await screen.findByRole("button", {
      name: "Remove A Great Article from saved articles",
    });
    expect(savedToggle).toHaveAttribute("aria-pressed", "true");
  });

  it("opens the share popover showing all social icons with no expand toggle", async () => {
    const user = userEvent.setup();
    renderNav();

    await user.click(screen.getByRole("button", { name: "Share this story" }));

    await waitFor(() => {
      expect(
        screen.getByRole("link", { name: /share on facebook/i }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("link", { name: /share on whatsapp/i }),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole("button", { name: /more sharing options/i }),
      ).not.toBeInTheDocument();
    });
  });
});
