import { describe, expect, it } from "vitest";

import { seriesDocumentPreview } from "./series-document-preview";

describe("seriesDocumentPreview", () => {
  it("labels active series in the subtitle", () => {
    expect(
      seriesDocumentPreview.prepare?.({
        title: "The Editors",
        status: "active",
        media: undefined,
      }),
    ).toEqual({
      title: "The Editors",
      subtitle: "Active",
      media: undefined,
    });
  });

  it("labels archived series in the subtitle", () => {
    expect(
      seriesDocumentPreview.prepare?.({
        title: "Retired Show",
        status: "archived",
        media: undefined,
      }),
    ).toEqual({
      title: "Retired Show",
      subtitle: "Archived",
      media: undefined,
    });
  });
});
