import { describe, expect, it, vi } from "vitest";

vi.mock("./PaywallIndicator", () => ({
  PaywallIndicator: () => <div data-testid="stub-indicator" />,
}));

vi.mock("./PaywallBanner", () => ({
  PaywallBanner: () => <div data-testid="stub-banner" />,
}));

import { render, screen } from "@/lib/test/test-utils";

import { PaywallGate } from "./PaywallGate";
import { articleFixture } from "./article-template.mocks";

describe("PaywallGate", () => {
  it("renders nothing when the article is unlocked", () => {
    const { container } = render(
      <PaywallGate article={articleFixture} locked={false} />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("renders the plain indicator fallback when no banner variant is provided", () => {
    render(<PaywallGate article={articleFixture} locked />);

    expect(screen.getByTestId("stub-indicator")).toBeInTheDocument();
    expect(screen.queryByTestId("stub-banner")).not.toBeInTheDocument();
  });

  it("renders the CMS-driven banner when a banner variant is provided", () => {
    render(
      <PaywallGate
        article={articleFixture}
        locked
        paywallBannerVariant="createAccount"
        freeRemaining={2}
      />,
    );

    expect(screen.getByTestId("stub-banner")).toBeInTheDocument();
    expect(screen.queryByTestId("stub-indicator")).not.toBeInTheDocument();
  });
});
