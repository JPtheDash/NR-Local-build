import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import OfflinePage from "./page";

describe("OfflinePage", () => {
  it("renders the offline heading and message", async () => {
    const ui = await OfflinePage();
    render(ui);

    expect(
      screen.getByRole("heading", { name: "You're offline" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "It looks like you've lost your internet connection. Reconnect and try again.",
      ),
    ).toBeInTheDocument();
  });
});
