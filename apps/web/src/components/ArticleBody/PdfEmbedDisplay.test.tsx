import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { PdfEmbedDisplay } from "./PdfEmbedDisplay";

describe("PdfEmbedDisplay", () => {
  it("renders the PDF in an iframe with a download link", () => {
    render(
      <PdfEmbedDisplay
        fileUrl="https://cdn.sanity.io/files/p/d/report.pdf"
        title="PDF document"
        heightPx={800}
        downloadLabel="Download PDF"
      />,
    );

    expect(screen.getByTitle("PDF document")).toHaveAttribute(
      "src",
      "https://cdn.sanity.io/files/p/d/report.pdf",
    );
    expect(screen.getByRole("link", { name: "Download PDF" })).toHaveAttribute(
      "href",
      "https://cdn.sanity.io/files/p/d/report.pdf",
    );
  });
});
