import { describe, expect, it, vi } from "vitest";

import { TrackingContext } from "@/components/AnalyticsProvider/tracking-context";
import { SearchPerformedTracker } from "@/components/SearchResults/SearchPerformedTracker";
import { render } from "@/lib/test/test-utils";

describe("SearchPerformedTracker", () => {
  it("fires search_performed once for a settled query and result count", () => {
    const track = vi.fn();

    render(
      <TrackingContext value={track}>
        <SearchPerformedTracker
          query="creed"
          resultCount={12}
          isLoading={false}
        />
      </TrackingContext>,
    );

    expect(track).toHaveBeenCalledExactlyOnceWith({
      type: "search_performed",
      properties: { query: "creed", resultCount: 12 },
    });
  });

  it("does not re-fire on a re-render with the same query and result count", () => {
    const track = vi.fn();

    const { rerender } = render(
      <TrackingContext value={track}>
        <SearchPerformedTracker
          query="creed"
          resultCount={12}
          isLoading={false}
        />
      </TrackingContext>,
    );
    rerender(
      <TrackingContext value={track}>
        <SearchPerformedTracker
          query="creed"
          resultCount={12}
          isLoading={false}
        />
      </TrackingContext>,
    );

    expect(track).toHaveBeenCalledOnce();
  });

  it("does not fire while the search is still loading", () => {
    const track = vi.fn();

    render(
      <TrackingContext value={track}>
        <SearchPerformedTracker query="creed" resultCount={0} isLoading />
      </TrackingContext>,
    );

    expect(track).not.toHaveBeenCalled();
  });

  it("does not fire for an empty or whitespace query", () => {
    const track = vi.fn();

    render(
      <TrackingContext value={track}>
        <SearchPerformedTracker query="   " resultCount={0} isLoading={false} />
      </TrackingContext>,
    );

    expect(track).not.toHaveBeenCalled();
  });

  it("does not throw when rendered without an AnalyticsProvider", () => {
    expect(() =>
      render(
        <SearchPerformedTracker
          query="creed"
          resultCount={12}
          isLoading={false}
        />,
      ),
    ).not.toThrow();
  });
});
