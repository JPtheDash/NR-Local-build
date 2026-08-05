import { afterEach, describe, expect, it, vi } from "vitest";

import { CommentsCountBadge } from "@/components/CommentsSection/CommentsCountBadge";
import { isViafouraEntryScriptLoaded } from "@/components/Viafoura/entry-script-load-state";
import { cleanup, render, screen } from "@/lib/test/test-utils";

vi.mock("@/components/Viafoura/entry-script-load-state", () => ({
  isViafouraEntryScriptLoaded: vi.fn(() => false),
}));

const queuedCallback = () => {};

afterEach(() => {
  cleanup();
  vi.mocked(isViafouraEntryScriptLoaded).mockReset().mockReturnValue(false);
  window.vf = undefined;
  window.vfQ = undefined;
});

describe("CommentsCountBadge", () => {
  it("renders the Viafoura count widget for the container", () => {
    render(<CommentsCountBadge containerId="article-1" />);

    expect(screen.getByTestId("viafoura-conversations-count")).toHaveAttribute(
      "vf-container-id",
      "article-1",
    );
  });

  it("labels the badge for screen readers", () => {
    render(<CommentsCountBadge containerId="article-1" />);

    expect(screen.getByLabelText("Number of comments")).toBeInTheDocument();
  });

  it("asks Viafoura to load its widget bundle without waiting for interaction", () => {
    render(<CommentsCountBadge containerId="article-1" />);

    expect(window.vfQ).toContainEqual({ highPriority: true });
  });

  it("keeps queue entries left by other Viafoura components", () => {
    window.vfQ = [queuedCallback];

    render(<CommentsCountBadge containerId="article-1" />);

    expect(window.vfQ).toEqual([queuedCallback, { highPriority: true }]);
  });

  it("requests a rescan when mounted after the entry script already scanned", () => {
    vi.mocked(isViafouraEntryScriptLoaded).mockReturnValue(true);
    const reset = vi.fn();
    window.vf = {
      session: {
        login: { openIdConnect: vi.fn() },
        logout: vi.fn().mockResolvedValue(undefined),
      },
      context: { get: vi.fn().mockResolvedValue({}), reset },
      $prepublish: vi.fn(),
    };

    render(<CommentsCountBadge containerId="article-1" />);
    const queue = window.vfQ ?? [];
    for (const entry of queue) {
      if (typeof entry === "function") {
        entry();
      }
    }

    expect(reset).toHaveBeenCalledTimes(1);
  });

  it("does not request a rescan on the entry script's first scan", () => {
    render(<CommentsCountBadge containerId="article-1" />);

    expect(window.vfQ).toEqual([{ highPriority: true }]);
  });
});
