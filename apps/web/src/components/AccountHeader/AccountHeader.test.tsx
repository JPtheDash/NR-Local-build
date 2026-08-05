import { describe, expect, it } from "vitest";

import { render, screen } from "@/lib/test/test-utils";

import { AccountHeader } from "./AccountHeader";

describe("AccountHeader", () => {
  it("links the logo to the site root by default", () => {
    render(<AccountHeader />);
    expect(
      screen.getByRole("link", { name: "National Review home" }),
    ).toHaveAttribute("href", "/");
  });

  it("renders a non-interactive logo when linkToHome is false", () => {
    render(<AccountHeader linkToHome={false} />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
