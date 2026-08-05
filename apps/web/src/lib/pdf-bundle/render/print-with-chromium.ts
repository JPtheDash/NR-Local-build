import sparticuzChromium from "@sparticuz/chromium";
import type { Browser } from "playwright-core";
import { chromium } from "playwright-core";

import { env } from "@/env";

// There's nothing special about these margins.
const PRINT_MARGIN = {
  top: "80px",
  bottom: "80px",
  left: "72px",
  right: "72px",
};

async function launchChromium(): Promise<Browser> {
  // Vercel functions have no system browser; @sparticuz/chromium ships one.
  if (env.VERCEL != null) {
    return chromium.launch({
      args: sparticuzChromium.args,
      executablePath: await sparticuzChromium.executablePath(),
    });
  }
  return chromium.launch();
}

export type ChromiumPrinter = Readonly<{
  printToPdf(html: string, footerText: string): Promise<Buffer>;
  close(): Promise<void>;
}>;

/** One headless browser reused across every chunk of a bundle render. */
export async function createChromiumPrinter(): Promise<ChromiumPrinter> {
  const browser = await launchChromium();
  const page = await browser.newPage();

  return {
    async printToPdf(html: string, footerText: string): Promise<Buffer> {
      await page.setContent(html);
      // The data-URI fonts must finish parsing before printing, or the first
      // paint (and the pdf) falls back to system fonts.
      await page.evaluate(() => document.fonts.ready);
      return page.pdf({
        format: "Letter",
        printBackground: true,
        displayHeaderFooter: true,
        headerTemplate: "<span></span>",
        footerTemplate: `<div style="width: 100%; text-align: center; font-size: 8px; color: #666666;">${footerText}</div>`,
        margin: PRINT_MARGIN,
      });
    },
    async close(): Promise<void> {
      await browser.close();
    },
  };
}
