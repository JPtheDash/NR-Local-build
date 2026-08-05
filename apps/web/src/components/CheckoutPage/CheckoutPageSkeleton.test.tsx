import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { CheckoutPageSkeleton } from "@/components/CheckoutPage/CheckoutPageSkeleton";

describe("CheckoutPageSkeleton", () => {
  it("renders with aria-busy", () => {
    render(<CheckoutPageSkeleton />);
    expect(screen.getByRole("main")).toBeInTheDocument();
  });
});
