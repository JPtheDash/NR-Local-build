import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { AdPlaceholder } from "@/components/AdPlaceholder/AdPlaceholder";

describe("AdPlaceholder", () => {
  it("renders the Advertisement label by default", () => {
    render(<AdPlaceholder variant="mediumRectangle" />);
    expect(screen.getByText("Advertisement")).toBeInTheDocument();
  });

  it("hides the label when showLabel is false", () => {
    render(<AdPlaceholder showLabel={false} variant="mediumRectangle" />);
    expect(screen.queryByText("Advertisement")).not.toBeInTheDocument();
  });

  it("merges className onto the outer wrapper", () => {
    render(<AdPlaceholder className="mt-4" variant="mediumRectangle" />);
    expect(screen.getByTestId("ad-placeholder")).toHaveClass("mt-4");
  });

  it("gives two instances with the same slotId distinct ad slot ids", async () => {
    render(
      <>
        <AdPlaceholder slotId="duplicate-slot" variant="mediumRectangle" />
        <AdPlaceholder slotId="duplicate-slot" variant="mediumRectangle" />
      </>,
    );
    const [firstSlot, secondSlot] =
      await screen.findAllByTestId("freestar-ad-slot");

    expect(firstSlot.id).not.toBe(secondSlot.id);
    expect(firstSlot.id).toMatch(/^duplicate-slot-/);
    expect(secondSlot.id).toMatch(/^duplicate-slot-/);
  });

  it("gives an ad slot id even when slotId is omitted", async () => {
    render(<AdPlaceholder variant="mediumRectangle" />);
    const slot = await screen.findByTestId("freestar-ad-slot");

    expect(slot.id).not.toBe("");
  });
});
