import { render, screen, waitFor } from "@/lib/test/test-utils";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ShareArticle } from "@/components/ShareArticle/ShareArticle";

const mocks = vi.hoisted(() => ({
  isNativePlatform: vi.fn(),
  share: vi.fn(),
}));

vi.mock("@/hooks/use-is-native-platform", () => ({
  useIsNativePlatform: (): boolean => Boolean(mocks.isNativePlatform()),
}));

vi.mock("@capacitor/share", () => ({
  Share: { share: mocks.share },
}));

const url = "https://www.nationalreview.com/article";
const title = "A Great Article";

beforeEach(() => {
  // Default to the web (non-native) branch; the native describe block overrides.
  mocks.isNativePlatform.mockReturnValue(false);
  mocks.share.mockResolvedValue(undefined);
});

afterEach(() => {
  mocks.isNativePlatform.mockReset();
  mocks.share.mockReset();
});

describe("ShareArticle", () => {
  it("renders the Share label and the primary social icons", () => {
    render(<ShareArticle url={url} title={title} />);

    expect(screen.getByText("Share this story")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /share on facebook/i }),
    ).toHaveAttribute(
      "href",
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    );
    expect(
      screen.getByRole("link", { name: /share on x/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /copy link to share on instagram/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /share on linkedin/i }),
    ).toBeInTheDocument();
  });

  it("does not show the additional icons by default", () => {
    render(<ShareArticle url={url} title={title} />);

    expect(
      screen.queryByRole("link", { name: /share on whatsapp/i }),
    ).not.toBeInTheDocument();
  });

  it("expands in place to show additional sharing options on click, hiding the toggle", async () => {
    const user = userEvent.setup();
    render(<ShareArticle url={url} title={title} />);

    await user.click(
      screen.getByRole("button", { name: /more sharing options/i }),
    );

    expect(
      screen.getByRole("link", { name: /share on whatsapp/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /print article/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /share on facebook/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /more sharing options/i }),
    ).not.toBeInTheDocument();
    await waitFor(() => {
      expect(
        screen.getByRole("link", { name: /share on whatsapp/i }),
      ).toHaveFocus();
    });
  });

  it("copies the link to the clipboard when the copy link button is clicked", async () => {
    const user = userEvent.setup();
    render(<ShareArticle url={url} title={title} />);

    await user.click(
      screen.getByRole("button", { name: /more sharing options/i }),
    );
    await user.click(screen.getByRole("button", { name: /^copy link$/i }));

    await waitFor(async () => {
      expect(await navigator.clipboard.readText()).toBe(url);
    });
  });

  it("opens a bordered panel with the same icon set when the tooltip variant's Share trigger is clicked", async () => {
    const user = userEvent.setup();
    render(<ShareArticle url={url} title={title} variant="tooltip" />);

    expect(
      screen.queryByRole("link", { name: /share on facebook/i }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Share this story" }));

    expect(
      screen.getByRole("link", { name: /share on facebook/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /more sharing options/i }),
    ).toBeInTheDocument();
  });

  it("shows all icons immediately with no expand toggle when expandedByDefault is true", async () => {
    const user = userEvent.setup();
    render(
      <ShareArticle
        url={url}
        title={title}
        variant="tooltip"
        expandedByDefault
      />,
    );

    await user.click(screen.getByRole("button", { name: "Share this story" }));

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

  it("expands the tooltip variant in the same panel without hiding the primary icons", async () => {
    const user = userEvent.setup();
    render(<ShareArticle url={url} title={title} variant="tooltip" />);

    await user.click(screen.getByRole("button", { name: "Share this story" }));
    await user.click(
      screen.getByRole("button", { name: /more sharing options/i }),
    );

    expect(
      screen.getByRole("link", { name: /share on whatsapp/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /share on facebook/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /more sharing options/i }),
    ).not.toBeInTheDocument();
  });

  describe("inside the native shell", () => {
    beforeEach(() => {
      mocks.isNativePlatform.mockReturnValue(true);
    });

    it("opens the OS share sheet directly for the icon variant instead of a popover", async () => {
      const user = userEvent.setup();
      render(<ShareArticle url={url} title={title} variant="icon" />);

      await user.click(
        screen.getByRole("button", { name: "Share this story" }),
      );

      expect(mocks.share).toHaveBeenCalledWith({
        title,
        url,
        dialogTitle: "Share this story",
      });
      expect(
        screen.queryByRole("link", { name: /share on facebook/i }),
      ).not.toBeInTheDocument();
    });

    it("opens the OS share sheet directly for the tooltip variant instead of a popover", async () => {
      const user = userEvent.setup();
      render(<ShareArticle url={url} title={title} variant="tooltip" />);

      await user.click(
        screen.getByRole("button", { name: "Share this story" }),
      );

      expect(mocks.share).toHaveBeenCalledWith({
        title,
        url,
        dialogTitle: "Share this story",
      });
      expect(
        screen.queryByRole("link", { name: /share on facebook/i }),
      ).not.toBeInTheDocument();
    });

    it("keeps the inline label variant's full icon row rather than the native share sheet", () => {
      render(<ShareArticle url={url} title={title} variant="label" />);

      expect(screen.getByText("Share this story")).toBeInTheDocument();
      expect(
        screen.getByRole("link", { name: /share on facebook/i }),
      ).toBeInTheDocument();
      expect(mocks.share).not.toHaveBeenCalled();
    });
  });
});
