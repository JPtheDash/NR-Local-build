import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { Skeleton } from "@/components/ui/skeleton/skeleton";

describe("Skeleton", () => {
  it("renders a pulsing placeholder", () => {
    render(<Skeleton data-testid="skeleton" />);
    expect(screen.getByTestId("skeleton")).toHaveClass(
      "animate-pulse",
      "bg-bg-base-tertiary",
      "rounded-md",
    );
  });

  it("is hidden from assistive technology", () => {
    render(<Skeleton data-testid="skeleton" />);
    expect(screen.getByTestId("skeleton")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("merges className onto the placeholder", () => {
    render(<Skeleton className="h-4 w-10" data-testid="skeleton" />);
    expect(screen.getByTestId("skeleton")).toHaveClass("h-4", "w-10");
  });
});
