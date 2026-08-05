import { createRef } from "react";

import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { Badge } from "./Badge";

describe("Badge", () => {
  it("renders label for text variants", () => {
    render(<Badge label="Featured" variant="default" />);
    expect(screen.getByText("Featured")).toBeInTheDocument();
  });

  it("renders label for each variant", () => {
    render(<Badge label="Live" variant="live" />);
    expect(screen.getByText("Live")).toBeInTheDocument();

    render(<Badge label="1:23" variant="video" />);
    expect(screen.getByText("1:23")).toBeInTheDocument();

    render(<Badge label="100+" variant="comments" />);
    expect(screen.getByText("100+")).toBeInTheDocument();
  });

  it("has correct displayName", () => {
    expect(Badge.displayName).toBe("Badge");
  });

  it("video variant renders an svg icon and label", () => {
    render(<Badge label="11:30" variant="video" />);
    const badge = screen.getByText("11:30").parentElement?.parentElement;
    expect(badge?.firstElementChild?.tagName.toLowerCase()).toBe("svg");
    expect(badge?.childElementCount).toBe(2);
  });

  it("audio variant renders an svg icon and label", () => {
    render(<Badge label="1:23" variant="audio" />);
    const badge = screen.getByText("1:23").parentElement?.parentElement;
    expect(badge?.firstElementChild?.tagName.toLowerCase()).toBe("svg");
  });

  it("comments variant renders an svg icon and label", () => {
    render(<Badge label="100+" variant="comments" />);
    const badge = screen.getByText("100+").parentElement;
    expect(badge?.firstElementChild?.tagName.toLowerCase()).toBe("svg");
    expect(badge?.childElementCount).toBe(2);
  });

  it("gallery variant renders an svg icon and label", () => {
    render(<Badge label="1/5" variant="gallery" />);
    const badge = screen.getByText("1/5").parentElement?.parentElement;
    expect(badge?.firstElementChild?.tagName.toLowerCase()).toBe("svg");
  });

  it("live variant renders an svg icon and label", () => {
    render(<Badge label="Live" variant="live" />);
    const badge = screen.getByText("Live").parentElement;
    expect(badge?.firstElementChild?.tagName.toLowerCase()).toBe("svg");
    expect(badge?.childElementCount).toBe(2);
  });

  it("uses sm icon for sm size", () => {
    render(<Badge label="0:42" size="sm" variant="video" />);
    const icon =
      screen.getByText("0:42").parentElement?.parentElement?.firstElementChild;
    expect(icon).toHaveClass("size-3");
  });

  it("merges className onto the badge", () => {
    render(<Badge className="ring-2" label="X" variant="default" />);
    expect(screen.getByText("X").parentElement).toHaveClass("ring-2");
  });

  it("forwards ref to the badge span", () => {
    const ref = createRef<HTMLSpanElement>();
    render(<Badge ref={ref} label="1:00" variant="video" />);
    expect(ref.current?.tagName).toBe("SPAN");
  });

  it("exposes the aria-label as the accessible name without an image role", () => {
    render(
      <Badge
        aria-label="Audio, 1 minute 23 seconds"
        label="1:23"
        variant="audio"
      />,
    );
    const badge = screen.getByLabelText("Audio, 1 minute 23 seconds");
    expect(badge).not.toHaveAttribute("role");
  });

  it("passes through native span attributes", () => {
    render(
      <Badge
        data-testid="badge-span"
        label="T"
        title="Tip"
        variant="default"
      />,
    );
    expect(screen.getByTestId("badge-span")).toHaveAttribute("title", "Tip");
  });
});
