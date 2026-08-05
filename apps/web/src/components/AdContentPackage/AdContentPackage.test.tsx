import { describe, expect, it } from "vitest";

import { AdContentPackage } from "@/components/AdContentPackage/AdContentPackage";
import { render, screen } from "@/lib/test/test-utils";

describe("AdContentPackage", () => {
  it("renders as a section element", () => {
    render(<AdContentPackage variant="billboard" />);

    expect(screen.getByTestId("ad-content-package").tagName).toBe("SECTION");
  });

  it("renders the ad placeholder with the given variant", () => {
    render(<AdContentPackage variant="mediumRectangle" />);

    expect(screen.getByTestId("ad-slot")).toHaveClass(
      "min-h-[250px]",
      "w-[300px]",
    );
  });

  it("gives each instance a distinct ad slot id", async () => {
    render(
      <>
        <AdContentPackage variant="billboard" />
        <AdContentPackage variant="billboard" />
      </>,
    );
    const [firstSlot, secondSlot] =
      await screen.findAllByTestId("freestar-ad-slot");

    expect(firstSlot.id).not.toBe(secondSlot.id);
  });

  it("merges className onto the outer section", () => {
    render(<AdContentPackage className="mt-4" variant="billboard" />);

    expect(screen.getByTestId("ad-content-package")).toHaveClass("mt-4");
  });

  it("has correct displayName", () => {
    expect(AdContentPackage.displayName).toBe("AdContentPackage");
  });
});
