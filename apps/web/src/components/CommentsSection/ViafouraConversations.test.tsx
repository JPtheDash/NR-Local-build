import { afterEach, describe, expect, it, vi } from "vitest";

import { ViafouraConversations } from "@/components/CommentsSection/ViafouraConversations";
import { isViafouraEntryScriptLoaded } from "@/components/Viafoura/entry-script-load-state";
import { cleanup, render, screen } from "@/lib/test/test-utils";

vi.mock("@/components/Viafoura/entry-script-load-state", () => ({
  isViafouraEntryScriptLoaded: vi.fn(() => false),
}));

type ViafouraMock = NonNullable<Window["vf"]>;

function installViafouraMock(): ViafouraMock {
  const vf: ViafouraMock = {
    session: {
      login: { openIdConnect: vi.fn() },
      logout: vi.fn().mockResolvedValue(undefined),
    },
    context: {
      get: vi.fn().mockResolvedValue({}),
      reset: vi.fn(),
    },
    $prepublish: vi.fn(),
  };
  window.vf = vf;
  return vf;
}

function flushViafouraQueue() {
  const queue = window.vfQ ?? [];
  window.vfQ = [];
  for (const entry of queue) {
    if (typeof entry === "function") {
      entry();
    }
  }
}

afterEach(() => {
  cleanup();
  vi.mocked(isViafouraEntryScriptLoaded).mockReset().mockReturnValue(false);
  window.vf = undefined;
  window.vfQ = undefined;
});

describe("ViafouraConversations", () => {
  it("renders the conversations widget for the container", () => {
    render(<ViafouraConversations containerId="article-1" />);

    expect(screen.getByTestId("viafoura-conversations")).toHaveAttribute(
      "vf-container-id",
      "article-1",
    );
  });

  it("requests a Viafoura rescan when mounted after the entry script loaded", () => {
    vi.mocked(isViafouraEntryScriptLoaded).mockReturnValue(true);
    const vf = installViafouraMock();

    render(<ViafouraConversations containerId="article-1" />);
    flushViafouraQueue();

    expect(vf.context.reset).toHaveBeenCalledTimes(1);
  });

  it("does not request a rescan when the entry script has not loaded yet", () => {
    installViafouraMock();

    render(<ViafouraConversations containerId="article-1" />);

    expect(window.vfQ).toEqual([{ highPriority: true }]);
  });
});
