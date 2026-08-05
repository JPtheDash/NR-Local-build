import { describe, expect, it } from "vitest";

import { NotFoundPageDisplay } from "@/components/NotFoundPage/NotFoundPageDisplay";
import { render, screen } from "@/lib/test/test-utils";

describe("NotFoundPageDisplay", () => {
  it("renders the heading and supporting message", () => {
    render(
      <NotFoundPageDisplay
        heading="We couldn't find that page"
        homeLabel="Back to the homepage"
        message="The page you're looking for may have moved."
      />,
    );

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "We couldn't find that page",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("The page you're looking for may have moved."),
    ).toBeInTheDocument();
  });

  it("links back to the homepage", () => {
    render(
      <NotFoundPageDisplay
        heading="We couldn't find that page"
        homeLabel="Back to the homepage"
        message="The page you're looking for may have moved."
      />,
    );

    expect(
      screen.getByRole("link", { name: "Back to the homepage" }),
    ).toHaveAttribute("href", "/");
  });
});
