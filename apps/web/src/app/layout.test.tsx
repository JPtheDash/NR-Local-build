import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it, vi } from "vitest";

import RootLayout, { metadata, viewport } from "./layout";

const { mockEnv } = vi.hoisted(() => ({
  mockEnv: { FREESTAR_LIVE_MODE: false },
}));

vi.mock("@/env", () => ({ env: mockEnv }));

vi.mock("@/lib/i18n/cached-resources", () => ({
  getCachedI18nResources: vi.fn(() => Promise.resolve({ en: { common: {} } })),
}));

vi.mock("next-i18next/client", () => ({
  I18nProvider: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock("next/font/local", () => ({
  default: () => ({ variable: "", className: "" }),
}));

vi.mock("next/script", () => ({
  default: ({ id }: { id: string }) => <script data-testid={id} id={id} />,
}));

describe("RootLayout", () => {
  it("wraps children with ClerkProvider", async () => {
    const ui = await RootLayout({ children: <span>hello</span> });
    render(ui);
    expect(screen.getByTestId("clerk-provider")).toBeInTheDocument();
  });

  it("adds the Freestar page url script when live mode is disabled", async () => {
    mockEnv.FREESTAR_LIVE_MODE = false;
    const ui = await RootLayout({ children: <span>hello</span> });
    render(ui);
    expect(screen.getByTestId("freestar-page-url")).toBeInTheDocument();
  });

  it("omits the Freestar page url script when live mode is enabled", async () => {
    mockEnv.FREESTAR_LIVE_MODE = true;
    const ui = await RootLayout({ children: <span>hello</span> });
    render(ui);
    expect(screen.queryByTestId("freestar-page-url")).not.toBeInTheDocument();
  });
});

describe("metadata", () => {
  it("references the web app manifest", () => {
    expect(metadata.manifest).toBe("/manifest.json");
  });

  it("configures the Apple web app metadata", () => {
    expect(metadata.appleWebApp).toEqual({
      capable: true,
      statusBarStyle: "black-translucent",
      title: "National Review",
    });
  });
});

describe("viewport", () => {
  it("sets the theme color", () => {
    expect(viewport.themeColor).toBe("#000000");
  });

  it("covers the display cutout so safe-area insets resolve", () => {
    expect(viewport.viewportFit).toBe("cover");
  });
});
