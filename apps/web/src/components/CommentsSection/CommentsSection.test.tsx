import { afterEach, describe, expect, it, vi } from "vitest";

import { CommentsSection } from "@/components/CommentsSection/CommentsSection";
import { clerkMockState, resetClerkMockState } from "@/lib/test/clerk-mock";
import { cleanup, render, screen } from "@/lib/test/test-utils";

afterEach(() => {
  cleanup();
  resetClerkMockState();
  vi.unstubAllEnvs();
});

describe("CommentsSection", () => {
  it("renders the comments heading with a Viafoura comment count", () => {
    render(<CommentsSection containerId="article-1" />);

    expect(
      screen.getByRole("heading", { name: "Comments" }),
    ).toBeInTheDocument();
    expect(screen.getByTestId("viafoura-conversations-count")).toHaveAttribute(
      "vf-container-id",
      "article-1",
    );
  });

  it("shows the login gate instead of the widget when signed out", () => {
    render(<CommentsSection containerId="article-1" />);

    expect(
      screen.getByText("Log in required to view comments."),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Sign up" })).toHaveAttribute(
      "href",
      "/sign-up",
    );
    expect(screen.getByRole("button", { name: "Log in" })).toBeInTheDocument();
    expect(
      screen.queryByTestId("viafoura-conversations"),
    ).not.toBeInTheDocument();
  });

  it("mounts the Viafoura conversations widget for the article when signed in", () => {
    clerkMockState.isSignedIn = true;
    clerkMockState.user = {
      primaryEmailAddress: { emailAddress: "reader@example.com" },
    };

    render(<CommentsSection containerId="article-1" />);

    expect(screen.getByTestId("viafoura-conversations")).toHaveAttribute(
      "vf-container-id",
      "article-1",
    );
    expect(screen.getByTestId("viafoura-tray")).toBeInTheDocument();
    expect(
      screen.queryByText("Log in required to view comments."),
    ).not.toBeInTheDocument();
  });

  it("hides the notification tray trigger but leaves the tray itself shown", () => {
    clerkMockState.isSignedIn = true;
    clerkMockState.user = {
      primaryEmailAddress: { emailAddress: "reader@example.com" },
    };

    render(<CommentsSection containerId="article-1" />);

    expect(
      screen.getByTestId("viafoura-tray-trigger").parentElement,
    ).toHaveClass("hidden");
    expect(screen.getByTestId("viafoura-tray").parentElement).not.toHaveClass(
      "hidden",
    );
  });

  it("does not mount the notification tray when signed out", () => {
    render(<CommentsSection containerId="article-1" />);

    expect(screen.queryByTestId("viafoura-tray")).not.toBeInTheDocument();
  });

  it("shows a developer notice instead of Viafoura in local development", () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("VITEST", "false");
    clerkMockState.isSignedIn = true;

    render(<CommentsSection containerId="article-1" />);

    expect(screen.getByTestId("comments-local-dev-notice")).toHaveTextContent(
      "Commenting is unavailable in local development.",
    );
    expect(
      screen.queryByTestId("viafoura-conversations"),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("viafoura-conversations-count"),
    ).not.toBeInTheDocument();
  });
});
