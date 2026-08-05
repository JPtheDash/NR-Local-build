import { describe, expect, it } from "vitest";

import { mapAddress } from "@/lib/address/map-address";

describe("mapAddress", () => {
  it("returns null when address is empty", () => {
    expect(mapAddress({})).toBeNull();
    expect(mapAddress(null)).toBeNull();
  });

  it("formats a full address into display lines", () => {
    expect(
      mapAddress({
        street1: "69th Flr",
        street2: "One World Trade Center",
        city: "New York",
        region: "NY",
        postalCode: "10007",
        country: "US",
      }),
    ).toEqual({
      street1: "69th Flr",
      street2: "One World Trade Center",
      city: "New York",
      region: "NY",
      postalCode: "10007",
      country: "United States",
      lines: [
        "69th Flr",
        "One World Trade Center",
        "New York, NY, 10007",
        "United States",
      ],
    });
  });
});
