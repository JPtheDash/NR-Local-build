import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area/scroll-area";

describe("ScrollArea", () => {
  it("renders the root with overflow-hidden", () => {
    render(<ScrollArea data-testid="root">content</ScrollArea>);

    expect(screen.getByTestId("root")).toHaveClass("overflow-hidden");
  });

  it("renders content inside the viewport", () => {
    render(<ScrollArea>scrollable content</ScrollArea>);

    expect(screen.getByText("scrollable content")).toBeInTheDocument();
  });

  it("accepts a custom className", () => {
    render(
      <ScrollArea data-testid="root" className="mt-4">
        content
      </ScrollArea>,
    );

    expect(screen.getByTestId("root")).toHaveClass("mt-4");
  });

  it("forwards type prop to Radix root", () => {
    render(
      <ScrollArea data-testid="root" type="always">
        content
      </ScrollArea>,
    );

    expect(screen.getByTestId("root")).toBeInTheDocument();
  });
});

describe("ScrollBar", () => {
  it("renders with vertical orientation by default", () => {
    render(
      <ScrollArea type="always">
        <ScrollBar data-testid="scrollbar" forceMount />
      </ScrollArea>,
    );

    expect(screen.getByTestId("scrollbar")).toHaveClass("w-1.5");
  });

  it("renders the Figma track styles for vertical orientation", () => {
    render(
      <ScrollArea
        type="always"
        className="h-20"
        scrollBarClassName="test-scrollbar"
      >
        <div className="h-40">tall content</div>
      </ScrollArea>,
    );

    const scrollbar = document.querySelector(".test-scrollbar");
    const track = scrollbar?.querySelector("[aria-hidden='true']");

    expect(scrollbar).toHaveClass("w-1.5");
    expect(track).toHaveClass("bg-bg-slider-default", "w-0.5");
  });

  it("renders with horizontal orientation", () => {
    render(
      <ScrollArea type="always">
        <ScrollBar
          data-testid="scrollbar"
          orientation="horizontal"
          forceMount
        />
      </ScrollArea>,
    );

    expect(screen.getByTestId("scrollbar")).toHaveClass("h-1.5");
  });
});
