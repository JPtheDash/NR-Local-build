import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { render, screen } from "@/lib/test/test-utils";

import { AnalyticsProvider } from "./index";
import { useTracking } from "./tracking-context";

function TrackProbe() {
  const track = useTracking();
  return (
    <button
      type="button"
      onClick={() =>
        track({ type: "article_viewed", properties: { articleId: "a1" } })
      }
    >
      {`track is ${typeof track}`}
    </button>
  );
}

function BareConsumer() {
  useTracking();
  return null;
}

describe("AnalyticsProvider", () => {
  it("exposes a track function to descendants", () => {
    render(
      <AnalyticsProvider>
        <TrackProbe />
      </AnalyticsProvider>,
    );

    expect(screen.getByRole("button")).toHaveTextContent("track is function");
  });

  it("dispatches a tracked event without throwing", async () => {
    const user = userEvent.setup();
    render(
      <AnalyticsProvider>
        <TrackProbe />
      </AnalyticsProvider>,
    );

    await user.click(screen.getByRole("button"));

    expect(screen.getByRole("button")).toBeInTheDocument();
  });

  it("throws when useTracking is used outside the provider", () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    expect(() => render(<BareConsumer />)).toThrow(
      "useTracking must be used within <AnalyticsProvider>",
    );

    consoleError.mockRestore();
  });
});
