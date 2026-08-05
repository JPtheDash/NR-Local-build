import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { fireEvent, render, screen } from "@/lib/test/test-utils";

import { SmoothAnchorScroll } from "./SmoothAnchorScroll";

function DemoPage() {
  return (
    <>
      <SmoothAnchorScroll />
      <a href="#section">Jump to section</a>
      {/* Raw <a> tags are the fixtures under test: SmoothAnchorScroll intercepts
          native anchor clicks, so these must not be next/link Links. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/other-page#section">Go to other page section</a>
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/other-page">Go to other page</a>
      <div id="section">Section</div>
    </>
  );
}

describe("SmoothAnchorScroll", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/current-page");
  });

  afterEach(() => {
    document.documentElement.classList.remove("scroll-smooth");
    vi.useRealTimers();
  });

  it("enables smooth scroll when clicking a same-page anchor link", async () => {
    const user = userEvent.setup();
    render(<DemoPage />);

    await user.click(screen.getByRole("link", { name: "Jump to section" }));

    expect(document.documentElement).toHaveClass("scroll-smooth");
  });

  it("does not enable smooth scroll when clicking a link to an anchor on another page", async () => {
    const user = userEvent.setup();
    render(<DemoPage />);

    await user.click(
      screen.getByRole("link", { name: "Go to other page section" }),
    );

    expect(document.documentElement).not.toHaveClass("scroll-smooth");
  });

  it("does not enable smooth scroll when clicking a link without a hash", async () => {
    const user = userEvent.setup();
    render(<DemoPage />);

    await user.click(screen.getByRole("link", { name: "Go to other page" }));

    expect(document.documentElement).not.toHaveClass("scroll-smooth");
  });

  it("disables smooth scroll once scrolling settles", async () => {
    const user = userEvent.setup();
    render(<DemoPage />);

    await user.click(screen.getByRole("link", { name: "Jump to section" }));
    expect(document.documentElement).toHaveClass("scroll-smooth");

    window.dispatchEvent(new Event("scrollend"));

    expect(document.documentElement).not.toHaveClass("scroll-smooth");
  });

  it("disables smooth scroll after a fallback timeout if scrollend never fires", () => {
    vi.useFakeTimers();
    render(<DemoPage />);

    fireEvent.click(screen.getByRole("link", { name: "Jump to section" }));
    expect(document.documentElement).toHaveClass("scroll-smooth");

    vi.advanceTimersByTime(1000);

    expect(document.documentElement).not.toHaveClass("scroll-smooth");
  });
});
