import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { BasicHeader } from "@/components/BasicHeader/BasicHeader";

describe("BasicHeader", () => {
  it("hides the decorative National Review logo from the accessibility tree", () => {
    render(<BasicHeader />);

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("does not render a heading when no subheading is provided", () => {
    render(<BasicHeader />);

    expect(screen.queryByRole("heading", { level: 1 })).not.toBeInTheDocument();
  });

  it("renders the subheading when provided", () => {
    render(<BasicHeader subheading="A better way to keep up with the news." />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "A better way to keep up with the news.",
      }),
    ).toBeInTheDocument();
  });
});
