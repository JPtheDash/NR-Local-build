type MediaCardEmbedProps = Readonly<{
  src: string;
  title: string;
  onLoad?: () => void;
}>;

/* Hosted-platform playback (YouTube/Vimeo); the platform supplies its own controls. */
export const MediaCardEmbed = ({ src, title, onLoad }: MediaCardEmbedProps) => (
  <iframe
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
    allowFullScreen
    className="absolute inset-0 size-full border-0"
    // eslint-disable-next-line @eslint-react/dom-no-unsafe-iframe-sandbox -- src is always a trusted cross-origin platform player (resolveVideoEmbedSrc), which cannot lift its own sandbox and needs scripts + storage to play
    sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
    src={src}
    title={title}
    onLoad={onLoad}
  />
);

MediaCardEmbed.displayName = "MediaCardEmbed";
