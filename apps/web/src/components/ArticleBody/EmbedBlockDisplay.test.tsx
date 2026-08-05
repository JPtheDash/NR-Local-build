import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { EmbedBlockDisplay } from "./EmbedBlockDisplay";

describe("EmbedBlockDisplay", () => {
  it("renders the src in an iframe with the configured height", () => {
    render(
      <EmbedBlockDisplay
        src="https://e.infogram.com/abc?src=embed"
        title="Embedded content"
        heightPx={604}
      />,
    );

    const frame = screen.getByTitle("Embedded content");
    expect(frame).toHaveAttribute(
      "src",
      "https://e.infogram.com/abc?src=embed",
    );
    expect(frame).toHaveStyle({ height: "604px" });
  });

  it("suppresses the provider's scrollbar", () => {
    render(
      <EmbedBlockDisplay
        src="https://e.infogram.com/abc?src=embed"
        title="Embedded content"
        heightPx={604}
      />,
    );

    expect(screen.getByTitle("Embedded content")).toHaveAttribute(
      "scrolling",
      "no",
    );
  });
});
