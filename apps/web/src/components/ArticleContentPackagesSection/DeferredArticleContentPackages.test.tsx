import { render, screen } from "@/lib/test/test-utils";
import { act } from "react";
import { describe, expect, it, vi } from "vitest";

type IntersectionObserverOptions = Readonly<{
  onChange?: (isIntersecting: boolean) => void;
}>;

let latestOnChange: ((isIntersecting: boolean) => void) | undefined;

vi.mock("usehooks-ts", () => ({
  useIntersectionObserver: (options: IntersectionObserverOptions) => {
    latestOnChange = options.onChange;
    return { ref: vi.fn() };
  },
}));

vi.mock(
  "@/components/ArticleContentPackagesSection/ArticleContentPackagesResolved",
  () => ({
    ArticleContentPackagesResolved: () => (
      <div data-testid="resolved-content-packages" />
    ),
  }),
);

import { DeferredArticleContentPackages } from "@/components/ArticleContentPackagesSection/DeferredArticleContentPackages";

describe("DeferredArticleContentPackages", () => {
  it("renders a skeleton and never calls the fetcher until it intersects", () => {
    const fetcher = vi.fn().mockResolvedValue({});

    render(<DeferredArticleContentPackages fetcher={fetcher} />);

    expect(fetcher).not.toHaveBeenCalled();
    expect(
      screen.queryByTestId("resolved-content-packages"),
    ).not.toBeInTheDocument();
  });

  it("calls the fetcher once it becomes intersecting and renders the resolved content", async () => {
    const fetcher = vi.fn().mockResolvedValue({});
    render(<DeferredArticleContentPackages fetcher={fetcher} />);

    act(() => {
      latestOnChange?.(true);
    });

    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(
      await screen.findByTestId("resolved-content-packages"),
    ).toBeInTheDocument();
  });

  it("does not call the fetcher again if the observer reports intersecting again", async () => {
    const fetcher = vi.fn().mockResolvedValue({});
    render(<DeferredArticleContentPackages fetcher={fetcher} />);

    act(() => {
      latestOnChange?.(true);
    });
    await screen.findByTestId("resolved-content-packages");

    act(() => {
      latestOnChange?.(true);
    });

    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});
