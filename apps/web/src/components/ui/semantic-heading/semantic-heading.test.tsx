import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { SemanticHeading } from "@/components/ui/semantic-heading/semantic-heading";
import { resolveChildHeadingTag } from "@/components/ui/semantic-heading/semantic-heading-utils";

describe("SemanticHeading", () => {
  it("renders the requested heading element", () => {
    render(
      <SemanticHeading as="h3" id="section-title">
        Section title
      </SemanticHeading>,
    );
    const heading = screen.getByRole("heading", {
      level: 3,
      name: "Section title",
    });
    expect(heading.tagName).toBe("H3");
    expect(heading).toHaveAttribute("id", "section-title");
  });

  it("resolves the next heading tag for nested content", () => {
    expect(resolveChildHeadingTag("h2")).toBe("h3");
    expect(resolveChildHeadingTag("h6")).toBe("h6");
  });
});
