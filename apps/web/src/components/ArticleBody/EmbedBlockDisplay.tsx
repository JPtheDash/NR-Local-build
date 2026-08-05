import { EmbedFrame } from "./EmbedFrame";

type EmbedBlockDisplayProps = Readonly<{
  src: string;
  title: string;
  caption?: string;
  heightPx: number;
}>;

// The height here is the one the provider's own embed snippet specified, and
// those snippets ship `scrolling="no"` because the provider's page is taller
// than the box it recommends. oEmbed-resolved embeds report their own height
// and keep their scrollbar.
export const EmbedBlockDisplay = ({
  src,
  title,
  caption,
  heightPx,
}: EmbedBlockDisplayProps) => (
  <EmbedFrame
    src={src}
    title={title}
    caption={caption}
    heightPx={heightPx}
    scrollable={false}
    allowFullScreen
  />
);
