import { getT } from "next-i18next/server";

import { OembedEmbed } from "./OembedEmbed";
import { PdfEmbedDisplay } from "./PdfEmbedDisplay";

const PDF_EMBED_HEIGHT = 800;

type PdfEmbedProps = Readonly<{
  fileUrl?: string | null;
  fileName?: string | null;
  scribdUrl?: string;
  title?: string;
}>;

export const PdfEmbed = async ({
  fileUrl,
  fileName,
  scribdUrl,
  title,
}: PdfEmbedProps) => {
  if (!scribdUrl && !fileUrl) {
    return null;
  }

  const caption = title ?? fileName ?? undefined;
  const { t } = await getT("article-embeds", { lng: "en" });

  if (scribdUrl) {
    return (
      <OembedEmbed
        url={scribdUrl}
        title={title ?? t("pdfTitle")}
        fallbackLabel={t("openDocument")}
        caption={caption}
        heightPx={PDF_EMBED_HEIGHT}
      />
    );
  }

  if (!fileUrl) {
    return null;
  }

  return (
    <PdfEmbedDisplay
      fileUrl={fileUrl}
      title={title ?? t("pdfTitle")}
      caption={caption}
      heightPx={PDF_EMBED_HEIGHT}
      downloadLabel={t("downloadPdf")}
    />
  );
};
