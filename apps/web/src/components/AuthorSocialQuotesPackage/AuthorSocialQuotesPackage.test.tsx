import { describe, expect, it } from "vitest";

import { AuthorSocialQuotesPackage } from "@/components/AuthorSocialQuotesPackage/AuthorSocialQuotesPackage";
import { render, screen } from "@/lib/test/test-utils";

import { mockQuotes } from "./AuthorSocialQuotesPackage.mocks";

describe("AuthorSocialQuotesPackage", () => {
  it("renders the section label and every quote card", () => {
    render(
      <AuthorSocialQuotesPackage label="From Social" quotes={mockQuotes} />,
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "From Social" }),
    ).toBeInTheDocument();
    expect(screen.getAllByTestId("quote-card-root")).toHaveLength(4);
    expect(
      screen.getByText("“A security win can look and feel like a loss”"),
    ).toBeInTheDocument();
  });

  it("renders nothing without quotes", () => {
    render(<AuthorSocialQuotesPackage label="From Social" quotes={[]} />);
    expect(
      screen.queryByTestId("author-social-quotes-root"),
    ).not.toBeInTheDocument();
  });
});
