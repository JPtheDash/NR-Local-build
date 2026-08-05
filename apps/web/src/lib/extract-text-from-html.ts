/** Plain text from a block of third-party or CMS HTML. Server-safe via jsdom. */
export async function extractTextFromHtml(
  html: string | null | undefined,
): Promise<string> {
  if (html == null || html.length === 0) {
    return "";
  }

  try {
    const { JSDOM } = await import("jsdom");
    // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- @types/jsdom's DOMWindow index signature erases the Document type
    const document = new JSDOM(html).window.document as Document;
    for (const script of document.querySelectorAll("script")) {
      script.remove();
    }
    // textContent flattens <br> line breaks; keep them for quoted post text.
    for (const lineBreak of document.querySelectorAll("br")) {
      lineBreak.replaceWith("\n");
    }
    return (document.body.textContent ?? "").trim();
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("Error extracting text from HTML", error);
    return "";
  }
}
