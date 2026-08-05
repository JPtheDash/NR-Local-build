import { describe, expect, it } from "vitest";

import { extractTextFromHtml } from "@/lib/extract-text-from-html";

describe("extractTextFromHtml", () => {
  it("strips markup and decodes entities from oEmbed html", async () => {
    const html =
      '<blockquote class="twitter-tweet"><p lang="en">Taxes &amp; spending<br>are up</p>&mdash; NR (@NR) <a href="https://x.com/nr/status/1">July 6, 2026</a></blockquote>\n<script async src="https://platform.twitter.com/widgets.js"></script>';

    await expect(extractTextFromHtml(html)).resolves.toBe(
      "Taxes & spending\nare up— NR (@NR) July 6, 2026",
    );
  });

  it("returns an empty string for script-only html", async () => {
    await expect(
      extractTextFromHtml("<script>alert(1)</script>"),
    ).resolves.toBe("");
  });

  it("returns an empty string for missing html", async () => {
    await expect(extractTextFromHtml(null)).resolves.toBe("");
    await expect(extractTextFromHtml(undefined)).resolves.toBe("");
  });
});
