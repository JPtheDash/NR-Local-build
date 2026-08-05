import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { SearchResultsSummary } from "@/components/SearchResults/SearchResultsSummary";

describe("SearchResultsSummary", () => {
  it("shows the result count and query", () => {
    render(<SearchResultsSummary query="national debt" resultCount={42} />);

    expect(screen.getByText("Showing 42 Results For")).toBeInTheDocument();
    expect(screen.getByText("national debt")).toBeInTheDocument();
  });

  it("shows a no-results message when the count is zero", () => {
    render(<SearchResultsSummary query="asdkjaslkdj" resultCount={0} />);

    expect(screen.getByText("No Results For")).toBeInTheDocument();
    expect(screen.getByText("asdkjaslkdj")).toBeInTheDocument();
  });

  it("shows the result count without a query segment when there is no query", () => {
    render(<SearchResultsSummary resultCount={36} />);

    expect(screen.getByText("Showing 36 Results")).toBeInTheDocument();
  });
});
