import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/viafoura", () => ({ isViafouraEnabled: () => false }));

import { ViafouraEntryScript } from "@/components/Viafoura/ViafouraEntryScript";

describe("ViafouraEntryScript", () => {
  it("renders nothing where Viafoura cannot serve", () => {
    const { container } = render(<ViafouraEntryScript />);
    expect(container).toBeEmptyDOMElement();
  });
});
