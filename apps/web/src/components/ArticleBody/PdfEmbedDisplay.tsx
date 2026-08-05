import { EmbedFallbackLink } from "./EmbedFallbackLink";
import { EmbedFrame } from "./EmbedFrame";

type PdfEmbedDisplayProps = Readonly<{
  fileUrl: string;
  title: string;
  caption?: string;
  heightPx: number;
  downloadLabel: string;
}>;

export const PdfEmbedDisplay = ({
  fileUrl,
  title,
  caption,
  heightPx,
  downloadLabel,
}: PdfEmbedDisplayProps) => (
  <>
    <EmbedFrame
      src={fileUrl}
      title={title}
      caption={caption}
      heightPx={heightPx}
    />
    <EmbedFallbackLink href={fileUrl} label={downloadLabel} />
  </>
);
